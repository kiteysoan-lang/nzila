insert into public.subscription_plans(name, description, duration_days, price, active, display_order)
values
  ('Journalier', 'Accès aux courses pendant 24 heures', 1, 3000, true, 1),
  ('Hebdomadaire', 'Accès aux courses pendant 7 jours', 7, 15000, true, 2),
  ('Mensuel', 'Accès aux courses pendant 30 jours', 30, 50000, true, 3)
on conflict do nothing;

insert into public.settings(key, value)
values
  ('pricing_matadi', '{"base_fare":1500,"price_per_km":800,"minimum_price":3000,"night_surcharge_percent":20}'::jsonb),
  ('pricing_boma', '{"base_fare":1500,"price_per_km":850,"minimum_price":3000,"night_surcharge_percent":20}'::jsonb),
  ('gps_location_fresh_seconds', '120'::jsonb)
on conflict (key) do update set value = excluded.value;
