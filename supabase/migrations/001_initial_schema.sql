create extension if not exists "pgcrypto";

create type user_role as enum ('PASSENGER','DRIVER','AMBASSADOR','ADMIN','SUPER_ADMIN');
create type validation_status as enum ('PENDING','APPROVED','SUSPENDED','REJECTED');
create type subscription_status as enum ('PENDING','ACTIVE','EXPIRED','CANCELLED');
create type payment_status as enum ('PENDING','VALIDATED','FAILED','REFUNDED');
create type ride_status as enum (
  'REQUESTED','SEARCHING','ACCEPTED','DRIVER_ARRIVING','DRIVER_ARRIVED',
  'IN_PROGRESS','COMPLETED','CANCELLED_BY_PASSENGER','CANCELLED_BY_DRIVER',
  'CANCELLED_BY_SYSTEM','EXPIRED'
);
create type ride_request_status as enum ('PENDING','ACCEPTED','DECLINED','EXPIRED','CANCELLED');
create type commission_status as enum ('PENDING','AVAILABLE','PAID','CANCELLED');
create type role_request_status as enum ('PENDING','APPROVED','REJECTED','CANCELLED');
create type role_request_type as enum ('DRIVER','AMBASSADOR');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'PASSENGER',
  full_name text,
  phone text unique,
  avatar_url text,
  status validation_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  status text not null default 'ACTIVE',
  created_at timestamptz not null default now()
);

create table public.zones (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.passengers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  default_city_id uuid references public.cities(id)
);

create table public.ambassadors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  balance numeric(12,2) not null default 0,
  status validation_status not null default 'PENDING'
);

create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  ambassador_id uuid references public.ambassadors(id),
  status validation_status not null default 'PENDING',
  is_online boolean not null default false,
  active_ride_id uuid,
  created_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  vehicle_type text not null,
  brand text,
  model text,
  color text,
  plate_number text not null,
  photo_url text,
  status validation_status not null default 'PENDING',
  unique (plate_number)
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_days integer not null check (duration_days > 0),
  price numeric(12,2) not null check (price >= 0),
  active boolean not null default true,
  display_order integer not null default 0
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  passenger_id uuid references public.passengers(id),
  driver_id uuid references public.drivers(id),
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'CDF',
  status payment_status not null default 'PENDING',
  provider text not null,
  payment_reference text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (provider, payment_reference)
);

create table public.driver_subscriptions (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id),
  plan_id uuid not null references public.subscription_plans(id),
  payment_id uuid references public.payments(id),
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  amount numeric(12,2) not null,
  status subscription_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at > starts_at)
);

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  passenger_id uuid not null references public.passengers(id),
  driver_id uuid references public.drivers(id),
  pickup_latitude double precision not null,
  pickup_longitude double precision not null,
  pickup_address text not null,
  destination_latitude double precision not null,
  destination_longitude double precision not null,
  destination_address text not null,
  distance_km numeric(8,2),
  estimated_duration integer,
  price numeric(12,2) not null,
  status ride_status not null default 'REQUESTED',
  requested_at timestamptz not null default now(),
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.drivers
  add constraint drivers_active_ride_fk
  foreign key (active_ride_id) references public.rides(id) on delete set null;

create table public.ride_requests (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  driver_id uuid not null references public.drivers(id),
  status ride_request_status not null default 'PENDING',
  sent_at timestamptz not null default now(),
  responded_at timestamptz,
  expires_at timestamptz not null,
  unique (ride_id, driver_id)
);

create table public.driver_locations (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  accuracy double precision,
  heading double precision,
  speed double precision,
  recorded_at timestamptz not null default now()
);

create table public.commissions (
  id uuid primary key default gen_random_uuid(),
  ambassador_id uuid not null references public.ambassadors(id),
  driver_id uuid not null references public.drivers(id),
  payment_id uuid not null references public.payments(id),
  amount numeric(12,2) not null,
  rate numeric(8,4),
  type text not null,
  status commission_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (payment_id)
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  passenger_id uuid not null references public.passengers(id),
  driver_id uuid not null references public.drivers(id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (ride_id, passenger_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value jsonb not null
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index rides_status_idx on public.rides(status);
create index rides_passenger_idx on public.rides(passenger_id);
create index rides_driver_idx on public.rides(driver_id);
create index ride_requests_ride_idx on public.ride_requests(ride_id);
create index ride_requests_driver_idx on public.ride_requests(driver_id);
create index driver_locations_driver_time_idx on public.driver_locations(driver_id, recorded_at desc);
create index subscriptions_driver_expiry_idx on public.driver_subscriptions(driver_id, expires_at desc);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('ADMIN','SUPER_ADMIN')
  );
$$;

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'SUPER_ADMIN'
  );
$$;

create or replace function public.is_driver_subscription_active(p_driver_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.driver_subscriptions s
    where s.driver_id = p_driver_id
      and s.status = 'ACTIVE'
      and s.starts_at <= now()
      and s.expires_at > now()
  );
$$;

create or replace function public.is_driver_available(p_driver_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.drivers d
    join public.vehicles v on v.driver_id = d.id
    where d.id = p_driver_id
      and d.status = 'APPROVED'
      and d.is_online
      and d.active_ride_id is null
      and v.status = 'APPROVED'
      and public.is_driver_subscription_active(p_driver_id)
      and exists (
        select 1 from public.driver_locations l
        where l.driver_id = p_driver_id
          and l.recorded_at >= now() - interval '2 minutes'
      )
  );
$$;

create or replace function public.accept_ride(p_request_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_request public.ride_requests%rowtype;
  v_driver public.drivers%rowtype;
  v_ride public.rides%rowtype;
begin
  select * into v_request from public.ride_requests where id = p_request_id for update;
  if not found or v_request.status <> 'PENDING' then
    raise exception 'Ride request is not pending';
  end if;
  select * into v_driver from public.drivers where id = v_request.driver_id for update;
  if v_driver.profile_id <> auth.uid() then raise exception 'Unauthorized'; end if;
  if not public.is_driver_available(v_driver.id) then raise exception 'Driver is not available'; end if;
  select * into v_ride from public.rides where id = v_request.ride_id for update;
  if v_ride.status not in ('REQUESTED','SEARCHING') or v_ride.driver_id is not null then
    raise exception 'Ride is already assigned';
  end if;

  update public.rides
  set driver_id = v_driver.id, status = 'ACCEPTED', accepted_at = now(), updated_at = now()
  where id = v_ride.id;

  update public.drivers set active_ride_id = v_ride.id where id = v_driver.id;
  update public.ride_requests set status = 'ACCEPTED', responded_at = now()
  where id = v_request.id;
  update public.ride_requests set status = 'CANCELLED', responded_at = now()
  where ride_id = v_ride.id and id <> v_request.id and status = 'PENDING';

  return v_ride.id;
end;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_profile_id uuid;
  v_desired_role text;
begin
  insert into public.profiles(id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.phone)
  returning id into v_profile_id;

  insert into public.passengers(profile_id)
  values (v_profile_id)
  on conflict (profile_id) do nothing;

  v_desired_role := new.raw_user_meta_data->>'desired_role';
  if v_desired_role in ('DRIVER','AMBASSADOR') then
    begin
      insert into public.role_change_requests(profile_id, requested_role)
      values (v_profile_id, v_desired_role::role_request_type);
    exception
      when others then
        null;
    end;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.zones enable row level security;
alter table public.passengers enable row level security;
alter table public.drivers enable row level security;
alter table public.vehicles enable row level security;
alter table public.ambassadors enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.driver_subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.rides enable row level security;
alter table public.ride_requests enable row level security;
alter table public.driver_locations enable row level security;
alter table public.commissions enable row level security;
alter table public.ratings enable row level security;
alter table public.notifications enable row level security;
alter table public.settings enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles_self_read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles_self_update" on public.profiles for update using (id = auth.uid()) with check (
  id = auth.uid() and role = (select role from public.profiles where id = auth.uid())
);
create policy "cities_public_read" on public.cities for select using (true);
create policy "zones_public_read" on public.zones for select using (true);
create policy "plans_public_read" on public.subscription_plans for select using (active);
create policy "plans_admin_manage" on public.subscription_plans for all using (public.is_super_admin());

create policy "passenger_self" on public.passengers for all using (
  profile_id = auth.uid() or public.is_admin()
) with check (profile_id = auth.uid());

create policy "driver_self" on public.drivers for select using (
  profile_id = auth.uid() or public.is_admin()
);
create policy "driver_location_self" on public.driver_locations for all using (
  exists (select 1 from public.drivers d where d.id = driver_id and d.profile_id = auth.uid())
) with check (
  exists (select 1 from public.drivers d where d.id = driver_id and d.profile_id = auth.uid())
);

create policy "rides_passenger" on public.rides for select using (
  exists (select 1 from public.passengers p where p.id = passenger_id and p.profile_id = auth.uid())
  or exists (select 1 from public.drivers d where d.id = driver_id and d.profile_id = auth.uid())
  or public.is_admin()
);
create policy "rides_passenger_create" on public.rides for insert with check (
  exists (select 1 from public.passengers p where p.id = passenger_id and p.profile_id = auth.uid())
);

create policy "ride_requests_driver" on public.ride_requests for select using (
  exists (select 1 from public.drivers d where d.id = driver_id and d.profile_id = auth.uid())
  or public.is_admin()
);

create policy "notifications_self" on public.notifications for all using (profile_id = auth.uid());
create policy "subscriptions_driver_read" on public.driver_subscriptions for select using (
  exists (select 1 from public.drivers d where d.id = driver_id and d.profile_id = auth.uid())
  or public.is_admin()
);
create policy "payments_admin_read" on public.payments for select using (public.is_admin());
create policy "commissions_admin" on public.commissions for select using (
  exists (select 1 from public.ambassadors a where a.id = ambassador_id and a.profile_id = auth.uid())
  or public.is_admin()
);
create policy "audit_admin" on public.audit_logs for select using (public.is_admin());
create policy "ratings_own" on public.ratings for all using (
  exists (select 1 from public.passengers p where p.id = passenger_id and p.profile_id = auth.uid())
) with check (
  exists (select 1 from public.passengers p where p.id = passenger_id and p.profile_id = auth.uid())
);

insert into public.cities(name, code, status) values
  ('Matadi','MATADI','ACTIVE'),
  ('Boma','BOMA','INACTIVE');

create or replace function public.validate_driver_payment(
  p_payment_id uuid,
  p_plan_id uuid
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_payment public.payments%rowtype;
  v_plan public.subscription_plans%rowtype;
  v_driver public.drivers%rowtype;
  v_subscription_id uuid;
begin
  if not public.is_admin() then raise exception 'Unauthorized'; end if;

  select * into v_payment from public.payments where id = p_payment_id for update;
  select * into v_plan from public.subscription_plans where id = p_plan_id;
  select * into v_driver from public.drivers where id = v_payment.driver_id;
  if not found or v_payment.status = 'VALIDATED' then
    raise exception 'Invalid or already validated payment';
  end if;

  update public.payments
  set status = 'VALIDATED', metadata = metadata || jsonb_build_object('validated_at', now())
  where id = p_payment_id;

  insert into public.driver_subscriptions(
    driver_id, plan_id, payment_id, starts_at, expires_at, amount, status
  )
  values (
    v_driver.id, v_plan.id, v_payment.id, now(),
    now() + (v_plan.duration_days || ' days')::interval,
    v_payment.amount, 'ACTIVE'
  )
  returning id into v_subscription_id;

  if v_driver.ambassador_id is not null then
    insert into public.commissions(
      ambassador_id, driver_id, payment_id, amount, rate, type, status
    )
    values (
      v_driver.ambassador_id, v_driver.id, v_payment.id,
      round(v_payment.amount * 0.10, 2), 10, 'PERCENTAGE', 'AVAILABLE'
    )
    on conflict (payment_id) do nothing;
  end if;

  insert into public.audit_logs(actor_id, action, entity_type, entity_id, metadata)
  values (
    auth.uid(), 'VALIDATE_PAYMENT', 'payment', p_payment_id,
    jsonb_build_object('subscription_id', v_subscription_id)
  );

  return v_subscription_id;
end;
$$;
