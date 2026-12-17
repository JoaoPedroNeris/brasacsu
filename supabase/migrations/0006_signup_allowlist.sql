-- O Auth grava app_metadata só depois do INSERT, então a trava de cadastro passa a usar
-- uma lista de emails liberados, preenchida apenas pela Edge Function (service_role).
create table private.signup_allowlist (
  email text primary key,
  created_at timestamptz not null default now()
);
revoke all on private.signup_allowlist from public, anon, authenticated;

create or replace function public.allow_signup(e text)
returns void language sql security definer set search_path = ''
as $$
  insert into private.signup_allowlist (email) values (lower(trim(e)))
  on conflict (email) do update set created_at = now()
$$;
revoke execute on function public.allow_signup(text) from public, anon, authenticated;
grant execute on function public.allow_signup(text) to service_role;

create or replace function private.block_public_signup()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  -- Liberação vale por 10 minutos e é consumida no uso.
  delete from private.signup_allowlist
  where email = lower(new.email) and created_at > now() - interval '10 minutes';
  if not found then
    raise exception 'Cadastro público desativado. Peça acesso a um admin do board.';
  end if;
  return new;
end $$;
revoke execute on function private.block_public_signup() from public, anon, authenticated;
