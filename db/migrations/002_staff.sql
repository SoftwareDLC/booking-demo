create table staff (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  name text not null,
  -- "salt:key" in hex; see lib/staff.ts.
  password_hash text not null
);

create table staff_sessions (
  -- A hash of the cookie's token, so a copy of this table signs nobody in.
  token_hash text primary key,
  staff_id uuid not null references staff (id) on delete cascade,
  expires_at timestamptz not null
);

-- The demo account. Its password, demo-staff, is public on purpose.
insert into staff (email, name, password_hash) values (
  'demo@cornersalon.example',
  'Demo stylist',
  'ff3b4f2a835c6341473daf992cb678e7:587bae28f6c606b8968064cbb577e8b491f3a2556a58fcb8d8203d778dd1f1ce'
);
