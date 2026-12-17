-- Revisão de segurança

-- 1) pg_net fora do schema public (advisor 0014). As funções continuam em net.*
select cron.unschedule('daily-reminders');
drop extension if exists pg_net;
create extension pg_net with schema extensions;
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

-- 2) "Trocar senha no 1º login": em vez de uma RPC que o usuário poderia chamar sem trocar
--    a senha, o aviso só some quando a senha realmente muda no Auth.
drop function if exists public.mark_password_changed();

create or replace function private.on_password_changed()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.encrypted_password is distinct from old.encrypted_password then
    update public.members set must_change_password = false where user_id = new.id;
  end if;
  return new;
end $$;

create trigger on_auth_password_changed
  after update of encrypted_password on auth.users
  for each row execute function private.on_password_changed();

-- 3) Bloqueia cadastro público: só contas criadas pela Edge Function admin-members.
--    (A regra final, com lista de emails liberados, está em 0006_signup_allowlist.sql.)
create or replace function private.block_public_signup()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'board_invite', '') <> 'true' then
    raise exception 'Cadastro público desativado. Peça acesso a um admin do board.';
  end if;
  return new;
end $$;

create trigger block_public_signup
  before insert on auth.users
  for each row execute function private.block_public_signup();

revoke execute on function private.on_password_changed(), private.block_public_signup() from public, anon, authenticated;
