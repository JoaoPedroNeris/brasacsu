export type TaskStatus = "pendente" | "em_andamento" | "concluida";
export type Priority = "baixa" | "media" | "alta";
export type UpdateKind = "atualizacao" | "observacao" | "dificuldade" | "sistema";
export type EventKind = "evento" | "reuniao" | "prazo_externo";

export interface Role {
  id: string;
  key: string;
  title_pt: string;
  title_en: string;
  objective: string;
  focus: string;
  responsibilities: string[];
  planning: string[];
  sort: number;
}

export interface Member {
  id: string;
  name: string;
  role_id: string | null;
  email: string | null;
  color: string;
  is_admin: boolean;
  active: boolean;
  user_id: string | null;
  must_change_password: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  owner_id: string;
  helpers: string[];
  status: TaskStatus;
  priority: Priority;
  start_date: string | null;
  due_date: string | null;
  goal_id: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface TaskUpdate {
  id: string;
  task_id: string;
  author_id: string | null;
  kind: UpdateKind;
  body: string;
  resolved: boolean;
  created_at: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  role_id: string | null;
  owner_id: string | null;
  target_date: string | null;
  created_by: string | null;
  created_at: string;
}

export interface CalEvent {
  id: string;
  title: string;
  kind: EventKind;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  location: string;
  description: string;
  created_by: string | null;
  created_at: string;
}

export interface Meeting {
  id: string;
  title: string;
  meeting_date: string;
  event_id: string | null;
  agenda: string;
  minutes: string;
  decisions: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  meeting_id: string;
  member_id: string;
  present: boolean;
}
