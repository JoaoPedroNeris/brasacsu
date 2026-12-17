-- BRASA CSU Board — schema
create extension if not exists pg_trgm with schema extensions;

create schema if not exists private;

create type public.task_status as enum ('pendente', 'em_andamento', 'concluida');
create type public.task_priority as enum ('baixa', 'media', 'alta');
create type public.update_kind as enum ('atualizacao', 'observacao', 'dificuldade', 'sistema');
create type public.event_kind as enum ('evento', 'reuniao', 'prazo_externo');

-- Cargos da diretoria -------------------------------------------------------
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title_pt text not null,
  title_en text not null,
  objective text not null default '',
  focus text not null default '',
  responsibilities text[] not null default '{}',
  planning text[] not null default '{}',
  sort int not null default 0
);

-- Membros do board (podem existir antes de terem conta) ----------------------
create table public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  role_id uuid references public.roles (id) on delete set null,
  email text unique check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  color text not null default '#16a34a' check (color ~ '^#[0-9a-fA-F]{6}$'),
  is_admin boolean not null default false,
  active boolean not null default true,
  user_id uuid unique references auth.users (id) on delete set null,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helpers (schema private: não exposto pela API) ----------------------------
create or replace function private.current_member_id()
returns uuid language sql stable security definer set search_path = ''
as $$
  select m.id from public.members m
  where m.user_id = (select auth.uid()) and m.active
  limit 1
$$;

create or replace function private.is_board_member()
returns boolean language sql stable security definer set search_path = ''
as $$ select private.current_member_id() is not null $$;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.members m
    where m.user_id = (select auth.uid()) and m.active and m.is_admin
  )
$$;

grant usage on schema private to authenticated;
grant execute on function private.current_member_id(), private.is_board_member(), private.is_admin() to authenticated;
revoke execute on function private.current_member_id(), private.is_board_member(), private.is_admin() from anon, public;

-- Metas ---------------------------------------------------------------------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 5000),
  role_id uuid references public.roles (id) on delete set null,
  owner_id uuid references public.members (id) on delete set null,
  target_date date,
  created_by uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Tarefas -------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 5000),
  owner_id uuid not null references public.members (id) on delete restrict,
  helpers uuid[] not null default '{}' check (cardinality(helpers) <= 15),
  status public.task_status not null default 'pendente',
  priority public.task_priority not null default 'media',
  start_date date,
  due_date date,
  goal_id uuid references public.goals (id) on delete set null,
  created_by uuid references public.members (id) on delete set null,
  updated_by uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  check (start_date is null or due_date is null or start_date <= due_date)
);
create index tasks_owner_idx on public.tasks (owner_id);
create index tasks_due_idx on public.tasks (due_date);
create index tasks_goal_idx on public.tasks (goal_id);
create index tasks_title_trgm on public.tasks using gin (title extensions.gin_trgm_ops);

-- Atualizações / observações / dificuldades --------------------------------
create table public.task_updates (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  author_id uuid references public.members (id) on delete set null,
  kind public.update_kind not null default 'atualizacao',
  body text not null check (char_length(body) between 1 and 4000),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index task_updates_task_idx on public.task_updates (task_id, created_at desc);
create index task_updates_created_idx on public.task_updates (created_at desc);

-- Eventos -------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  kind public.event_kind not null default 'evento',
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  location text not null default '' check (char_length(location) <= 300),
  description text not null default '' check (char_length(description) <= 5000),
  created_by uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);
create index events_starts_idx on public.events (starts_at);

-- Reuniões e atas -----------------------------------------------------------
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  meeting_date timestamptz not null,
  event_id uuid references public.events (id) on delete set null,
  agenda text not null default '' check (char_length(agenda) <= 10000),
  minutes text not null default '' check (char_length(minutes) <= 50000),
  decisions text not null default '' check (char_length(decisions) <= 10000),
  created_by uuid references public.members (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.meeting_attendance (
  meeting_id uuid not null references public.meetings (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  present boolean not null default false,
  primary key (meeting_id, member_id)
);

-- Progresso das metas -------------------------------------------------------
create view public.goal_progress with (security_invoker = true) as
  select g.id as goal_id,
         count(t.id)::int as total,
         count(t.id) filter (where t.status = 'concluida')::int as done
  from public.goals g
  left join public.tasks t on t.goal_id = g.id
  group by g.id;

-- Triggers ------------------------------------------------------------------
create or replace function private.stamp_created_by()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.created_by := coalesce(private.current_member_id(), new.created_by);
  return new;
end $$;

create trigger goals_created_by before insert on public.goals
  for each row execute function private.stamp_created_by();
create trigger events_created_by before insert on public.events
  for each row execute function private.stamp_created_by();
create trigger meetings_created_by before insert on public.meetings
  for each row execute function private.stamp_created_by();

create or replace function private.tasks_before_write()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare me uuid := private.current_member_id();
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(me, new.created_by);
    new.created_at := now();
  else
    new.created_by := old.created_by;
    new.created_at := old.created_at;
  end if;
  new.updated_by := coalesce(me, new.updated_by);
  new.updated_at := now();
  if new.status = 'concluida' and (tg_op = 'INSERT' or old.status <> 'concluida') then
    new.completed_at := now();
  elsif new.status <> 'concluida' then
    new.completed_at := null;
  end if;
  return new;
end $$;

create trigger tasks_before_write before insert or update on public.tasks
  for each row execute function private.tasks_before_write();

create or replace function private.status_label(s public.task_status)
returns text language sql immutable set search_path = ''
as $$ select case s when 'pendente' then 'Pendente' when 'em_andamento' then 'Em andamento' else 'Concluída' end $$;

create or replace function private.tasks_log_changes()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := private.current_member_id();
  msgs text[] := '{}';
  old_name text; new_name text;
begin
  if tg_op = 'INSERT' then
    insert into public.task_updates (task_id, author_id, kind, body)
    values (new.id, me, 'sistema', 'Tarefa criada');
    return new;
  end if;
  if new.status is distinct from old.status then
    msgs := msgs || ('Status: ' || private.status_label(old.status) || ' → ' || private.status_label(new.status));
  end if;
  if new.owner_id is distinct from old.owner_id then
    select name into old_name from public.members where id = old.owner_id;
    select name into new_name from public.members where id = new.owner_id;
    msgs := msgs || ('Responsável: ' || coalesce(old_name, '—') || ' → ' || coalesce(new_name, '—'));
  end if;
  if new.due_date is distinct from old.due_date then
    msgs := msgs || ('Prazo: ' || coalesce(to_char(old.due_date, 'DD/MM/YYYY'), 'sem prazo') || ' → ' || coalesce(to_char(new.due_date, 'DD/MM/YYYY'), 'sem prazo'));
  end if;
  if cardinality(msgs) > 0 then
    insert into public.task_updates (task_id, author_id, kind, body)
    values (new.id, me, 'sistema', array_to_string(msgs, ' · '));
  end if;
  return new;
end $$;

create trigger tasks_log_changes after insert or update on public.tasks
  for each row execute function private.tasks_log_changes();

create or replace function private.task_updates_before_insert()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  -- O autor é sempre quem está logado (não dá pra forjar).
  -- Entradas 'sistema' são bloqueadas para usuários pela política RLS de insert.
  if (select auth.uid()) is not null then
    new.author_id := private.current_member_id();
  end if;
  new.created_at := now();
  return new;
end $$;

create trigger task_updates_before_insert before insert on public.task_updates
  for each row execute function private.task_updates_before_insert();

create or replace function private.meetings_touch()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  new.created_by := old.created_by;
  return new;
end $$;

create trigger meetings_touch before update on public.meetings
  for each row execute function private.meetings_touch();

-- Busca de tarefas parecidas (anti-duplicação) ------------------------------
create or replace function public.similar_open_tasks(q text)
returns table (id uuid, title text, owner_id uuid, status public.task_status, score real)
language sql stable security invoker set search_path = ''
as $$
  select t.id, t.title, t.owner_id, t.status,
         extensions.similarity(t.title, q) as score
  from public.tasks t
  where t.status <> 'concluida'
    and char_length(q) >= 4
    and (extensions.similarity(t.title, q) > 0.25 or t.title ilike '%' || q || '%')
  order by score desc
  limit 5
$$;

-- (mark_password_changed foi substituída por um trigger em 0005_security_hardening.sql)
revoke execute on function public.similar_open_tasks(text) from anon, public;
grant execute on function public.similar_open_tasks(text) to authenticated;
