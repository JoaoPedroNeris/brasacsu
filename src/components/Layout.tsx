import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { Activity, CalendarDays, ClipboardList, Flag, Home, KeyRound, LogOut, NotebookPen, Plus, Search, Settings, Users } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";
import { UiContext, type NewEventDefaults } from "../lib/ui-state";
import type { Task } from "../lib/types";
import { STATUS, cx } from "../lib/utils";
import { Avatar, Button } from "./ui";
import TaskDrawer from "./TaskDrawer";
import TaskForm from "./TaskForm";
import EventForm from "./EventForm";

type NavItem = { to: string; label: string; short?: string; icon: typeof Home; end?: boolean };

const NAV: NavItem[] = [
  { to: "/", label: "Meu painel", short: "Painel", icon: Home, end: true },
  { to: "/calendario", label: "Calendário", icon: CalendarDays },
  { to: "/tarefas", label: "Tarefas", icon: ClipboardList },
  { to: "/board", label: "Board", icon: Users },
  { to: "/metas", label: "Metas", icon: Flag },
  { to: "/reunioes", label: "Reuniões & Atas", icon: NotebookPen },
  { to: "/atividade", label: "Atividade", icon: Activity },
];

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cx("flex items-center gap-2", className)}>
      <img src="/logo.png" alt="BRASA CSU" width={40} height={40} className="h-10 w-10 shrink-0" />
      <div className="leading-tight">
        <div className="font-extrabold tracking-tight">BRASA CSU</div>
        <div className="text-xs text-slate-500">Board 2026–2027</div>
      </div>
    </div>
  );
}

function GlobalSearch() {
  const { tasks, memberById, roleOf } = useData();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [, setParams] = useSearchParams();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return tasks
      .filter((t) => t.title.toLowerCase().includes(s) || t.description.toLowerCase().includes(s) || memberById.get(t.owner_id)?.name.toLowerCase().includes(s))
      .sort((a, b) => Number(a.status === "concluida") - Number(b.status === "concluida"))
      .slice(0, 8);
  }, [q, tasks, memberById]);

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Quem cuida de…? (busque uma tarefa)"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-green-600 focus:bg-white"
      />
      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {results.map((t) => {
            const m = memberById.get(t.owner_id);
            return (
              <button
                key={t.id}
                onClick={() => {
                  setParams((p) => {
                    p.set("t", t.id);
                    return p;
                  });
                  setOpen(false);
                  setQ("");
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
              >
                <Avatar member={m} size={28} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{t.title}</div>
                  <div className="truncate text-xs text-slate-500">
                    {m?.name} · {roleOf(t.owner_id)?.title_pt} · {STATUS[t.status].label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { me, signOut } = useAuth();
  const { error } = useData();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const taskId = params.get("t");
  const [newTask, setNewTask] = useState<Partial<Task> | null>(null);
  const [eventModal, setEventModal] = useState<{ id?: string; date?: string } | null>(null);

  const openTask = useCallback(
    (id: string) =>
      setParams((p) => {
        p.set("t", id);
        return p;
      }),
    [setParams],
  );
  const closeTask = () =>
    setParams((p) => {
      p.delete("t");
      return p;
    });

  const ui = useMemo(
    () => ({
      openTask,
      openNewTask: (d?: Partial<Task>) => setNewTask(d ?? {}),
      openNewEvent: (d?: NewEventDefaults) => setEventModal({ date: d?.date }),
      openEvent: (id: string) => setEventModal({ id }),
    }),
    [openTask],
  );

  const nav: NavItem[] = me?.is_admin ? [...NAV, { to: "/admin", label: "Admin", icon: Settings }] : NAV;

  return (
    <UiContext.Provider value={ui}>
      <div className="flex min-h-full">
        {/* Sidebar desktop */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
          <Logo className="mb-6 px-2" />
          <nav className="flex flex-1 flex-col gap-1">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cx("flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition", isActive ? "bg-green-50 text-green-800" : "text-slate-600 hover:bg-slate-50")
                }
              >
                <n.icon size={18} /> {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2">
            <Avatar member={me} size={34} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{me?.name}</div>
              <button onClick={() => void signOut().then(() => navigate("/"))} className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600">
                <LogOut size={12} /> Sair
              </button>
              <button onClick={() => navigate("/senha")} className="flex items-center gap-1 text-xs text-slate-500 hover:text-green-700">
                <KeyRound size={12} /> Trocar senha
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
            <Logo className="lg:hidden [&_div.leading-tight]:hidden sm:[&_div.leading-tight]:block" />
            <GlobalSearch />
            <div className="ml-auto flex items-center gap-2">
              <Button onClick={() => setNewTask({})} className="whitespace-nowrap">
                <Plus size={18} /> <span className="hidden sm:inline">Nova tarefa</span>
              </Button>
              <button onClick={() => navigate("/senha")} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Trocar senha">
                <KeyRound size={18} />
              </button>
              <button onClick={() => void signOut()} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Sair">
                <LogOut size={18} />
              </button>
            </div>
          </header>
          {error && <div className="bg-red-50 px-4 py-2 text-sm text-red-700">Erro ao carregar dados: {error}</div>}
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-24 lg:p-6 lg:pb-6">
            <Outlet />
          </main>
        </div>

        {/* Navegação inferior no celular */}
        <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-slate-200 bg-white py-1.5 lg:hidden">
          {nav.slice(0, 4).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cx("flex flex-col items-center gap-0.5 px-2 py-1 text-[11px]", isActive ? "text-green-700" : "text-slate-500")}>
              <n.icon size={20} />
              {n.short ?? n.label}
            </NavLink>
          ))}
          <MoreMenu items={nav.slice(4)} />
        </nav>
      </div>

      {taskId && <TaskDrawer taskId={taskId} onClose={closeTask} />}
      <TaskForm open={newTask !== null} defaults={newTask ?? undefined} onClose={() => setNewTask(null)} onCreated={openTask} />
      <EventForm open={eventModal !== null} eventId={eventModal?.id} defaultDate={eventModal?.date} onClose={() => setEventModal(null)} />
    </UiContext.Provider>
  );
}

function MoreMenu({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] text-slate-500">
        <span className="text-lg leading-5">⋯</span>
        Mais
      </button>
      {open && (
        <div className="absolute bottom-full right-0 mb-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-slate-50">
              <n.icon size={16} /> {n.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}
