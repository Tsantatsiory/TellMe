create extension if not exists pgcrypto;

create type public.theme_preference as enum ('dark', 'system');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username = lower(username) and username ~ '^[a-z0-9_]{3,30}$'),
  email text not null unique check (email = lower(email)),
  avatar_url text,
  theme_preference public.theme_preference not null default 'dark',
  created_at timestamptz not null default now()
);

create table public.prompts (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(trim(text)) between 3 and 160),
  category text not null default 'general' check (category ~ '^[a-z0-9-]{2,32}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.users(id) on delete cascade,
  prompt_text text check (prompt_text is null or char_length(trim(prompt_text)) between 3 and 160),
  content text not null check (char_length(trim(content)) between 1 and 300),
  is_read boolean not null default false,
  is_archived boolean not null default false,
  sender_hash text not null check (sender_hash ~ '^[a-f0-9]{64}$'),
  metadata_hints jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata_hints) = 'object'),
  created_at timestamptz not null default now()
);

create table public.blocked_hashes (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.users(id) on delete cascade,
  sender_hash text not null check (sender_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  unique (recipient_id, sender_hash)
);

create index prompts_active_category_idx on public.prompts(category, id) where is_active;
create index messages_recipient_created_idx on public.messages(recipient_id, created_at desc, id desc);
create index messages_recipient_unread_idx on public.messages(recipient_id, created_at desc, id desc) where not is_read and not is_archived;
create index messages_recipient_active_idx on public.messages(recipient_id, created_at desc, id desc) where not is_archived;
create index blocked_hashes_recipient_idx on public.blocked_hashes(recipient_id, created_at desc);

alter table public.users enable row level security;
alter table public.prompts enable row level security;
alter table public.messages enable row level security;
alter table public.blocked_hashes enable row level security;

create policy "users select own" on public.users for select to authenticated using ((select auth.uid()) = id);
create policy "users insert own" on public.users for insert to authenticated with check ((select auth.uid()) = id);
create policy "users update own" on public.users for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "prompts select active" on public.prompts for select to anon, authenticated using (is_active);
create policy "messages select recipient" on public.messages for select to authenticated using ((select auth.uid()) = recipient_id);
create policy "messages update recipient" on public.messages for update to authenticated using ((select auth.uid()) = recipient_id) with check ((select auth.uid()) = recipient_id);
create policy "messages delete recipient" on public.messages for delete to authenticated using ((select auth.uid()) = recipient_id);
create policy "blocked hashes manage recipient" on public.blocked_hashes for all to authenticated using ((select auth.uid()) = recipient_id) with check ((select auth.uid()) = recipient_id);

create or replace function public.get_public_profile(requested_username text)
returns table (id uuid, username text, avatar_url text)
language sql security definer set search_path = public as $$
  select id, username, avatar_url from public.users
  where username = lower(trim(requested_username)) limit 1;
$$;
revoke all on function public.get_public_profile(text) from public;
grant execute on function public.get_public_profile(text) to anon, authenticated;

-- Le hash n'est jamais renvoyé au navigateur : le blocage et l'archivage sont atomiques.
create or replace function public.block_message(message_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  fingerprint text;
begin
  select sender_hash into fingerprint from public.messages
  where id = message_id and recipient_id = auth.uid();
  if fingerprint is null then raise exception 'Message introuvable'; end if;
  insert into public.blocked_hashes (recipient_id, sender_hash)
  values (auth.uid(), fingerprint)
  on conflict (recipient_id, sender_hash) do nothing;
  update public.messages set is_archived = true
  where id = message_id and recipient_id = auth.uid();
end;
$$;
revoke all on function public.block_message(uuid) from public;
grant execute on function public.block_message(uuid) to authenticated;

alter publication supabase_realtime add table public.messages;

grant usage on schema public to anon, authenticated;
grant select on table public.prompts to anon, authenticated;
grant select, insert, update on table public.users to authenticated;
grant select, update, delete on table public.messages to authenticated;
grant select, insert, update, delete on table public.blocked_hashes to authenticated;
