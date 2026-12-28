create table public.enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text check (char_length(email) <= 120),
  service text check (char_length(service) <= 80),
  message text check (char_length(message) <= 2000),
  source text check (char_length(source) <= 30),
  status text not null default 'New' check (status in ('New','Contacted','In progress','Closed')),
  notes text not null default ''
);
create table public.admins (user_id uuid primary key references auth.users on delete cascade);

alter table public.enquiries enable row level security;
alter table public.admins enable row level security;
revoke all on public.enquiries, public.admins from anon, authenticated;
grant insert (name, phone, email, service, message, source) on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant select on public.admins to authenticated;

create policy "see own admin row" on public.admins for select to authenticated using (user_id = auth.uid());
create policy "anyone can send" on public.enquiries for insert to anon, authenticated with check (true);
create policy "admins read" on public.enquiries for select to authenticated using (exists (select 1 from public.admins where user_id = auth.uid()));
create policy "admins update" on public.enquiries for update to authenticated using (exists (select 1 from public.admins where user_id = auth.uid()));
create policy "admins delete" on public.enquiries for delete to authenticated using (exists (select 1 from public.admins where user_id = auth.uid()));
