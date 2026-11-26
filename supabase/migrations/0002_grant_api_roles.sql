-- Les policies RLS filtrent les lignes ; ces GRANT autorisent PostgREST à atteindre les tables.
-- L'accès réel reste limité par les policies de 0001_initial_schema.sql.
grant usage on schema public to anon, authenticated;

grant select on table public.prompts to anon, authenticated;

grant select, insert, update on table public.users to authenticated;
grant select, update, delete on table public.messages to authenticated;
grant select, insert, update, delete on table public.blocked_hashes to authenticated;
