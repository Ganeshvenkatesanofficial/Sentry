-- Sentry — Twilio pivot schema additions
-- Non-destructive: adds columns + two new tables. Existing rows unaffected.

-- 1. Extend calls with Twilio + scam-classification columns
alter table calls add column if not exists twilio_call_sid text unique;
alter table calls add column if not exists twilio_stream_sid text;
alter table calls add column if not exists from_e164 text;
alter table calls add column if not exists to_e164 text;
alter table calls add column if not exists classified_scam_type text;
alter table calls add column if not exists persona_key text;

-- 2. Append-only scam-signal evidence
create table if not exists scam_signals (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null references calls(id) on delete cascade,
  signal_type text not null,
  payload jsonb not null,
  captured_at timestamptz not null default now()
);
create index if not exists scam_signals_call_id_idx on scam_signals(call_id);

-- 3. User contacts (family alert destinations). RLS: owner-only.
create table if not exists user_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  phone_e164 text not null,
  label text,
  is_family_alert boolean default false,
  created_at timestamptz not null default now()
);
create index if not exists user_contacts_owner_idx on user_contacts(owner_id);

alter table user_contacts enable row level security;
create policy "owner_can_read_own_contacts" on user_contacts
  for select using (auth.uid() = owner_id);
create policy "owner_can_insert_own_contacts" on user_contacts
  for insert with check (auth.uid() = owner_id);
create policy "owner_can_update_own_contacts" on user_contacts
  for update using (auth.uid() = owner_id);
create policy "owner_can_delete_own_contacts" on user_contacts
  for delete using (auth.uid() = owner_id);
