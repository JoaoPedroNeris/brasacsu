import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "./supabase";
import type { Attendance, CalEvent, Goal, Meeting, Member, Role, Task, TaskUpdate } from "./types";

type TableName = "roles" | "members" | "tasks" | "goals" | "events" | "meetings" | "task_updates" | "meeting_attendance";

interface DataState {
  roles: Role[];
  members: Member[];
  tasks: Task[];
  goals: Goal[];
  progress: Record<string, { total: number; done: number }>;
  events: CalEvent[];
  meetings: Meeting[];
  attendance: Attendance[];
  updates: TaskUpdate[];
}

interface DataCtx extends DataState {
  loading: boolean;
  error: string | null;
  refresh: (t?: TableName) => Promise<void>;
  memberById: Map<string, Member>;
  roleById: Map<string, Role>;
  roleOf: (memberId: string | null | undefined) => Role | undefined;
}

const empty: DataState = {
  roles: [], members: [], tasks: [], goals: [], progress: {}, events: [], meetings: [], attendance: [], updates: [],
};

const Ctx = createContext<DataCtx | null>(null);

async function fetchTable(t: TableName): Promise<Partial<DataState>> {
  switch (t) {
    case "roles": {
      const { data, error } = await supabase.from("roles").select("*").order("sort");
      if (error) throw error;
      return { roles: data as Role[] };
    }
    case "members": {
      const { data, error } = await supabase.from("members").select("*").order("created_at");
      if (error) throw error;
      return { members: data as Member[] };
    }
    case "tasks": {
      const [{ data, error }, { data: prog, error: e2 }] = await Promise.all([
        supabase.from("tasks").select("*").order("due_date", { ascending: true, nullsFirst: false }).limit(2000),
        supabase.from("goal_progress").select("*"),
      ]);
      if (error) throw error;
      if (e2) throw e2;
      const progress: DataState["progress"] = {};
      for (const p of (prog ?? []) as { goal_id: string; total: number; done: number }[]) {
        progress[p.goal_id] = { total: p.total, done: p.done };
      }
      return { tasks: data as Task[], progress };
    }
    case "goals": {
      const { data, error } = await supabase.from("goals").select("*").order("target_date", { nullsFirst: false });
      if (error) throw error;
      return { goals: data as Goal[] };
    }
    case "events": {
      const { data, error } = await supabase.from("events").select("*").order("starts_at").limit(2000);
      if (error) throw error;
      return { events: data as CalEvent[] };
    }
    case "meetings": {
      const { data, error } = await supabase.from("meetings").select("*").order("meeting_date", { ascending: false });
      if (error) throw error;
      return { meetings: data as Meeting[] };
    }
    case "meeting_attendance": {
      const { data, error } = await supabase.from("meeting_attendance").select("*");
      if (error) throw error;
      return { attendance: data as Attendance[] };
    }
    case "task_updates": {
      // Últimos 60 dias + todas as dificuldades ainda abertas.
      const since = new Date(Date.now() - 60 * 86400000).toISOString();
      const [{ data: recent, error }, { data: open, error: e2 }] = await Promise.all([
        supabase.from("task_updates").select("*").gte("created_at", since).order("created_at", { ascending: false }).limit(1000),
        supabase.from("task_updates").select("*").eq("kind", "dificuldade").eq("resolved", false),
      ]);
      if (error) throw error;
      if (e2) throw e2;
      const map = new Map<string, TaskUpdate>();
      for (const u of [...(recent ?? []), ...(open ?? [])] as TaskUpdate[]) map.set(u.id, u);
      const updates = [...map.values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
      return { updates };
    }
  }
}

const ALL: TableName[] = ["roles", "members", "tasks", "goals", "events", "meetings", "meeting_attendance", "task_updates"];

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<Map<TableName, number>>(new Map());

  const refresh = useCallback(async (t?: TableName) => {
    try {
      const parts = await Promise.all((t ? [t] : ALL).map(fetchTable));
      setState((s) => Object.assign({}, s, ...parts));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
    const debounced = (t: TableName) => {
      const prev = timers.current.get(t);
      if (prev) window.clearTimeout(prev);
      timers.current.set(t, window.setTimeout(() => void refresh(t), 250));
    };
    const channel = supabase.channel("board-changes");
    for (const t of ALL) {
      channel.on("postgres_changes", { event: "*", schema: "public", table: t }, () => {
        debounced(t);
        if (t === "tasks") debounced("task_updates");
        if (t === "goals") debounced("tasks");
      });
    }
    channel.subscribe();
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      void supabase.removeChannel(channel);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  const memberById = useMemo(() => new Map(state.members.map((m) => [m.id, m])), [state.members]);
  const roleById = useMemo(() => new Map(state.roles.map((r) => [r.id, r])), [state.roles]);
  const roleOf = useCallback(
    (id: string | null | undefined) => {
      const m = id ? memberById.get(id) : undefined;
      return m?.role_id ? roleById.get(m.role_id) : undefined;
    },
    [memberById, roleById],
  );

  return (
    <Ctx.Provider value={{ ...state, loading, error, refresh, memberById, roleById, roleOf }}>
      {children}
    </Ctx.Provider>
  );
}

export function useData(): DataCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useData fora do DataProvider");
  return c;
}
