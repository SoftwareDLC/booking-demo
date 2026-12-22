alter table bookings add column note text check (length(note) between 1 and 200);
