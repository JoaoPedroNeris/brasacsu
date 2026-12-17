-- Segredo interno (gerado no próprio banco, guardado no Vault, nunca sai do servidor)
-- usado pelo pg_cron para chamar a Edge Function de lembretes.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'internal_secret',
  'Segredo interno para chamadas pg_cron -> Edge Functions');

-- A URL do projeto é configurada uma vez (não é segredo, mas fica fora do código):
--   select vault.create_secret('https://<ref>.supabase.co', 'project_url', 'URL do projeto');

create or replace function public.check_internal_secret(s text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'internal_secret' and decrypted_secret = s
  )
$$;
revoke execute on function public.check_internal_secret(text) from public, anon, authenticated;
grant execute on function public.check_internal_secret(text) to service_role;

-- Lembretes diários às 8h de Fort Collins (15:00 UTC no horário de inverno, MST)
select cron.schedule(
  'daily-reminders',
  '0 15 * * *',
  $cron$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/daily-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-internal-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'internal_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  )
  $cron$
);
