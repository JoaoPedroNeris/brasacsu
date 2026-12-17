import { useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import type { EventDropArg, EventInput } from "@fullcalendar/core";
import { Plus } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useData } from "../lib/data";
import { useUi } from "../lib/ui-state";
import { EVENT_KIND, isOverdue, cx } from "../lib/utils";
import { Button, MemberSelect } from "../components/ui";

type Layer = "tarefas" | "eventos" | "metas";

export default function CalendarPage() {
  const { tasks, events, goals, members, memberById, refresh } = useData();
  const { openTask, openEvent, openNewTask, openNewEvent } = useUi();
  const [member, setMember] = useState("");
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ tarefas: true, eventos: true, metas: true });
  const [hideDone, setHideDone] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  const items = useMemo<EventInput[]>(() => {
    const out: EventInput[] = [];
    if (layers.tarefas) {
      for (const t of tasks) {
        if (!t.due_date) continue;
        if (member && t.owner_id !== member && !t.helpers.includes(member)) continue;
        if (hideDone && t.status === "concluida") continue;
        const m = memberById.get(t.owner_id);
        out.push({
          id: `t:${t.id}`,
          title: `${t.status === "concluida" ? "✓ " : t.status === "em_andamento" ? "◐ " : "○ "}${t.title} · ${m?.name ?? ""}`,
          start: t.due_date,
          allDay: true,
          backgroundColor: m?.color ?? "#64748b",
          classNames: cx(t.status === "concluida" && "is-done", isOverdue(t) && "is-overdue").split(" ").filter(Boolean),
          editable: true,
        });
      }
    }
    if (layers.eventos) {
      for (const e of events) {
        out.push({
          id: `e:${e.id}`,
          title: `${e.kind === "reuniao" ? "👥 " : e.kind === "prazo_externo" ? "📌 " : "🎉 "}${e.title}`,
          start: e.starts_at,
          end: e.ends_at ?? undefined,
          allDay: e.all_day,
          backgroundColor: EVENT_KIND[e.kind].color,
          editable: true,
        });
      }
    }
    if (layers.metas) {
      for (const g of goals) {
        if (!g.target_date) continue;
        if (member && g.owner_id !== member) continue;
        out.push({ id: `g:${g.id}`, title: `🎯 Meta: ${g.title}`, start: g.target_date, allDay: true, backgroundColor: "#7c3aed", editable: false });
      }
    }
    return out;
  }, [tasks, events, goals, layers, member, hideDone, memberById]);

  async function onDrop(arg: EventDropArg) {
    const [kind, id] = arg.event.id.split(":");
    const start = arg.event.start;
    if (!start) return arg.revert();
    if (kind === "t") {
      const d = arg.event.startStr.slice(0, 10);
      const { error } = await supabase.from("tasks").update({ due_date: d }).eq("id", id);
      if (error) arg.revert();
      else void refresh("tasks");
    } else if (kind === "e") {
      const { error } = await supabase
        .from("events")
        .update({ starts_at: start.toISOString(), ends_at: arg.event.end ? arg.event.end.toISOString() : null })
        .eq("id", id);
      if (error) arg.revert();
      else void refresh("events");
    } else arg.revert();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-extrabold">Calendário</h1>
        <MemberSelect className="w-full sm:w-56" members={members} value={member} onChange={setMember} allowAll="Todo o board" />
        {(["tarefas", "eventos", "metas"] as Layer[]).map((l) => (
          <button
            key={l}
            onClick={() => setLayers({ ...layers, [l]: !layers[l] })}
            className={cx("rounded-full px-3 py-1.5 text-sm font-medium capitalize ring-1", layers[l] ? "bg-green-700 text-white ring-green-700" : "bg-white text-slate-600 ring-slate-300")}
          >
            {l}
          </button>
        ))}
        <label className="flex items-center gap-1.5 text-sm text-slate-600">
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> ocultar concluídas
        </label>
      </div>

      {picked && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-3 text-sm">
          <span className="font-medium">Adicionar em {picked.split("-").reverse().join("/")}:</span>
          <Button size="sm" onClick={() => { openNewTask({ due_date: picked, owner_id: member || undefined }); setPicked(null); }}>
            <Plus size={14} /> Tarefa
          </Button>
          <Button size="sm" variant="outline" onClick={() => { openNewEvent({ date: picked }); setPicked(null); }}>
            <Plus size={14} /> Evento / reunião
          </Button>
          <button className="ml-auto text-slate-500" onClick={() => setPicked(null)}>cancelar</button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
          locale={ptBrLocale}
          timeZone="local"
          initialView={window.innerWidth < 640 ? "listMonth" : "dayGridMonth"}
          headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,listMonth" }}
          height="auto"
          dayMaxEvents={4}
          events={items}
          eventDrop={(a) => void onDrop(a)}
          dateClick={(a) => setPicked(a.dateStr.slice(0, 10))}
          eventClick={(a) => {
            const [kind, id] = a.event.id.split(":");
            if (kind === "t") openTask(id);
            else if (kind === "e") openEvent(id);
          }}
        />
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
        <span>○ pendente · ◐ em andamento · ✓ concluída — cor = responsável</span>
        <span>🎉 evento · 👥 reunião · 📌 data importante · 🎯 meta</span>
        <span className="font-medium text-red-600">contorno vermelho = atrasada</span>
        <span>Clique num dia para adicionar · arraste para mudar a data</span>
      </div>
    </div>
  );
}
