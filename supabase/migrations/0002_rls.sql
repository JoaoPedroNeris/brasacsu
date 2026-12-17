-- BRASA CSU Board — Row Level Security
-- Regra geral: só membros ativos do board (logados e ligados a um registro em members) acessam dados.
-- "Todos podem tudo" em tarefas, metas, eventos e reuniões. Membros e cargos: só admins editam.

alter table public.roles enable row level security;
alter table public.members enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.task_updates enable row level security;
alter table public.events enable row level security;
alter table public.meetings enable row level security;
alter table public.meeting_attendance enable row level security;

-- Defesa em profundidade: usuário anônimo não tem nenhum privilégio nas tabelas.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;

-- roles
create policy roles_select on public.roles for select to authenticated
  using ((select private.is_board_member()));
create policy roles_admin_write on public.roles for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- members: o próprio usuário sempre consegue ver o seu registro (necessário no 1º login)
create policy members_select on public.members for select to authenticated
  using ((select private.is_board_member()) or user_id = (select auth.uid()));
create policy members_admin_insert on public.members for insert to authenticated
  with check ((select private.is_admin()));
create policy members_admin_update on public.members for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy members_admin_delete on public.members for delete to authenticated
  using ((select private.is_admin()));
-- user_id só é definido pela Edge Function (service role), nunca pelo navegador.
revoke insert, update on public.members from authenticated;
grant insert (name, role_id, email, color, is_admin, active) on public.members to authenticated;
grant update (name, role_id, email, color, is_admin, active) on public.members to authenticated;

-- goals, tasks, events, meetings, meeting_attendance: todos os membros do board
create policy goals_all on public.goals for all to authenticated
  using ((select private.is_board_member())) with check ((select private.is_board_member()));
create policy tasks_all on public.tasks for all to authenticated
  using ((select private.is_board_member())) with check ((select private.is_board_member()));
create policy events_all on public.events for all to authenticated
  using ((select private.is_board_member())) with check ((select private.is_board_member()));
create policy meetings_all on public.meetings for all to authenticated
  using ((select private.is_board_member())) with check ((select private.is_board_member()));
create policy attendance_all on public.meeting_attendance for all to authenticated
  using ((select private.is_board_member())) with check ((select private.is_board_member()));

-- task_updates: todos leem; cada um escreve como si mesmo; ninguém cria entrada 'sistema';
-- qualquer membro pode marcar uma dificuldade como resolvida; só autor/admin apaga.
create policy updates_select on public.task_updates for select to authenticated
  using ((select private.is_board_member()));
create policy updates_insert on public.task_updates for insert to authenticated
  with check ((select private.is_board_member()) and kind <> 'sistema');
create policy updates_update on public.task_updates for update to authenticated
  using ((select private.is_board_member())) with check ((select private.is_board_member()));
create policy updates_delete on public.task_updates for delete to authenticated
  using (kind <> 'sistema' and (author_id = (select private.current_member_id()) or (select private.is_admin())));
revoke update on public.task_updates from authenticated;
grant update (resolved) on public.task_updates to authenticated;

-- Realtime: mudanças aparecem na hora para todos (respeitando RLS)
alter publication supabase_realtime add table
  public.tasks, public.task_updates, public.events, public.goals,
  public.meetings, public.meeting_attendance, public.members;
