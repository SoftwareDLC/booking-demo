create table services (
  id text primary key,
  name text not null,
  minutes int not null check (minutes > 0),
  price_cents int not null check (price_cents >= 0)
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  service_id text not null references services (id),
  customer_name text not null check (length(customer_name) between 1 and 80),
  day date not null,
  start_minute int not null check (start_minute between 0 and 1439),
  minutes int not null check (minutes > 0),
  status text not null default 'booked' check (status in ('booked', 'cancelled')),
  created_at timestamptz not null default now(),
  -- One stylist, so two active bookings can never overlap, even when requests race.
  constraint bookings_no_overlap exclude using gist (
    int4range(
      (day - date '2000-01-01') * 1440 + start_minute,
      (day - date '2000-01-01') * 1440 + start_minute + minutes
    ) with &&
  ) where (status = 'booked')
);

insert into services (id, name, minutes, price_cents) values
  ('trim', 'Quick trim', 30, 2500),
  ('cut', 'Cut and style', 60, 4500),
  ('color', 'Full color', 120, 11000);
