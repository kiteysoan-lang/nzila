create table public.role_change_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  requested_role role_request_type not null,
  status role_request_status not null default 'PENDING',
  reason text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index one_pending_role_request_per_profile
  on public.role_change_requests(profile_id, requested_role)
  where status = 'PENDING';

create index role_change_requests_status_idx
  on public.role_change_requests(status, created_at desc);

alter table public.role_change_requests enable row level security;

create policy "role_request_owner_read"
  on public.role_change_requests for select
  using (profile_id = auth.uid() or public.is_admin());

create policy "role_request_owner_insert"
  on public.role_change_requests for insert
  with check (
    profile_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'PASSENGER'
    )
  );

create policy "role_request_admin_manage"
  on public.role_change_requests for all
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.submit_role_change_request(p_role role_request_type)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_request_id uuid;
  v_profile public.profiles%rowtype;
begin
  select * into v_profile
  from public.profiles
  where id = auth.uid()
  for update;

  if not found then
    raise exception 'Utilisateur introuvable';
  end if;

  if v_profile.role <> 'PASSENGER' then
    raise exception 'Seuls les passagers peuvent demander un changement de rôle';
  end if;

  if exists (
    select 1
    from public.role_change_requests
    where profile_id = auth.uid()
      and requested_role = p_role
      and status = 'PENDING'
  ) then
    raise exception 'Une demande identique est déjà en attente';
  end if;

  insert into public.role_change_requests(profile_id, requested_role)
  values (auth.uid(), p_role)
  returning id into v_request_id;

  insert into public.notifications(profile_id, type, title, body)
  values (
    auth.uid(),
    'ROLE_REQUEST_CREATED',
    'Demande envoyée',
    case p_role
      when 'DRIVER' then 'Votre demande pour devenir chauffeur est en attente.'
      when 'AMBASSADOR' then 'Votre demande pour devenir ambassadeur est en attente.'
    end
  );

  return v_request_id;
end;
$$;

create or replace function public.review_role_change_request(
  p_request_id uuid,
  p_approved boolean,
  p_reason text default null
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_request public.role_change_requests%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  select * into v_request
  from public.role_change_requests
  where id = p_request_id
  for update;

  if not found or v_request.status <> 'PENDING' then
    raise exception 'Demande introuvable ou déjà traitée';
  end if;

  if p_approved then
    update public.profiles
    set role = v_request.requested_role::text::user_role,
        status = 'APPROVED',
        updated_at = now()
    where id = v_request.profile_id;

    if v_request.requested_role = 'DRIVER' then
      insert into public.drivers(profile_id, status)
      values (v_request.profile_id, 'PENDING')
      on conflict (profile_id) do update set status = 'PENDING';
    elsif v_request.requested_role = 'AMBASSADOR' then
      insert into public.ambassadors(profile_id, status)
      values (v_request.profile_id, 'APPROVED')
      on conflict (profile_id) do update set status = 'APPROVED';
    end if;
  end if;

  update public.role_change_requests
  set status = case when p_approved then 'APPROVED' else 'REJECTED' end,
      reason = p_reason,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      updated_at = now()
  where id = p_request_id;

  insert into public.notifications(profile_id, type, title, body)
  values (
    v_request.profile_id,
    'ROLE_REQUEST_REVIEWED',
    case when p_approved then 'Demande approuvée' else 'Demande refusée' end,
    p_reason
  );
end;
$$;
