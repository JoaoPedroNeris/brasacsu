import { useEffect, useMemo, useState } from "react";
import { CalendarPlus, Check, Plus, Save, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useData } from "../lib/data";
import type { Meeting } from "../lib/types";
import { cx, fmtDateTime, fromLocalInput, toLocalInput } from "../lib/utils";
import { Avatar, Button, Card, Empty, Field, inputCls } from "../components/ui";

const AGENDA_TEMPLATE = `1. Check-in rápido de cada área (2 min cada)
2. Tarefas atrasadas e dificuldades
3. Próximos eventos
4. Decisões necessárias
5. Próximos passos`;

const MINUTES_TEMPLATE = `Resumo da reunião:

Atualizações por área:
- Presidência:
- Vice-presidência:
- Secretaria:
- Tesouraria:
- Comunidade:
- Parcerias:
- BRASA Liaison:
- Design:
- Mídia:

Pontos de atenção:
`;

export default function Meetings() {
  const { meetings, refresh } = useData();
  const [selected, setSelected] = useState<string | null>(null);
  const current = meetings.find((m) => m.id === selected) ?? null;

  useEffect(() => {
    if (!selected && meetings.length) setSelected(meetings[0].id);
  }, [meetings, selected]);

  async function create() {
    const d = new Date();
    d.setHours(18, 0, 0, 0);
    const { data, error } = await supabase
      .from("meetings")
      .insert({ title: "Reunião de diretoria", meeting_date: d.toISOString(), agenda: AGENDA_TEMPLATE, minutes: MINUTES_TEMPLATE })
      .select("id")
      .single();
    await refresh("meetings");
    if (!error && data) setSelected(data.id);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-2xl font-extrabold">Reuniões & Atas</h1>
          <p className="text-slate-500">Pauta, presença, ata e decisões — tudo registrado para consultas futuras.</p>
        </div>
        <Button onClick={() => void create()}>
          <Plus size={16} /> Nova reunião
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-2">
          {meetings.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">Nenhuma reunião registrada.</p>
          ) : (
            <ul>
              {meetings.map((m) => (
                <li key={m.id}>
                  <button onClick={() => setSelected(m.id)} className={cx("w-full rounded-xl px-3 py-2 text-left", selected === m.id ? "bg-green-50" : "hover:bg-slate-50")}>
                    <div className="font-medium">{m.title}</div>
                    <div className="text-xs text-slate-500">{fmtDateTime(m.meeting_date)}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        {current ? <MeetingEditor key={current.id} meeting={current} onDeleted={() => setSelected(null)} /> : <Empty>Crie uma reunião para começar a ata.</Empty>}
      </div>
    </div>
  );
}

function MeetingEditor({ meeting, onDeleted }: { meeting: Meeting; onDeleted: () => void }) {
  const { members, attendance, refresh } = useData();
  const [draft, setDraft] = useState(meeting);
  const [saved, setSaved] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const present = useMemo(
    () => new Set(attendance.filter((a) => a.meeting_id === meeting.id && a.present).map((a) => a.member_id)),
    [attendance, meeting.id],
  );

  const set = <K extends keyof Meeting>(k: K, v: Meeting[K]) => {
    setDraft({ ...draft, [k]: v });
    setSaved(false);
  };

  async function save() {
    const { error } = await supabase
      .from("meetings")
      .update({ title: draft.title.trim() || "Reunião", meeting_date: draft.meeting_date, agenda: draft.agenda, minutes: draft.minutes, decisions: draft.decisions })
      .eq("id", meeting.id);
    if (error) setErr(error.message);
    else {
      setErr(null);
      setSaved(true);
      void refresh("meetings");
    }
  }

  async function toggle(memberId: string) {
    await supabase.from("meeting_attendance").upsert({ meeting_id: meeting.id, member_id: memberId, present: !present.has(memberId) });
    await refresh("meeting_attendance");
  }

  async function addToCalendar() {
    const end = new Date(new Date(draft.meeting_date).getTime() + 3600000).toISOString();
    const { data, error } = await supabase
      .from("events")
      .insert({ title: draft.title, kind: "reuniao", starts_at: draft.meeting_date, ends_at: end })
      .select("id")
      .single();
    if (error) return setErr(error.message);
    await supabase.from("meetings").update({ event_id: data.id }).eq("id", meeting.id);
    void refresh("events");
    void refresh("meetings");
  }

  async function remove() {
    if (!confirm("Excluir esta reunião e a ata?")) return;
    await supabase.from("meetings").delete().eq("id", meeting.id);
    await refresh("meetings");
    onDeleted();
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <Field label="Título">
          <input maxLength={200} className={inputCls} value={draft.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="Data e hora">
          <input type="datetime-local" className={inputCls} value={toLocalInput(draft.meeting_date)} onChange={(e) => e.target.value && set("meeting_date", fromLocalInput(e.target.value))} />
        </Field>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Presença ({present.size}/{members.filter((m) => m.active).length})</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {members.filter((m) => m.active).map((m) => {
            const on = present.has(m.id);
            return (
              <button key={m.id} onClick={() => void toggle(m.id)} className={cx("inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-sm ring-1 transition", on ? "bg-green-50 ring-green-400" : "bg-white text-slate-500 ring-slate-200")}>
                <Avatar member={m} size={24} />
                {m.name}
                {on && <Check size={14} className="text-green-700" />}
              </button>
            );
          })}
        </div>
      </div>

      <Field label="Pauta">
        <textarea rows={5} maxLength={10000} className={inputCls} value={draft.agenda} onChange={(e) => set("agenda", e.target.value)} />
      </Field>
      <Field label="Ata">
        <textarea rows={12} maxLength={50000} className={cx(inputCls, "font-mono text-sm")} value={draft.minutes} onChange={(e) => set("minutes", e.target.value)} />
      </Field>
      <Field label="Decisões tomadas">
        <textarea rows={4} maxLength={10000} className={inputCls} value={draft.decisions} onChange={(e) => set("decisions", e.target.value)} placeholder="- Decidimos que…" />
      </Field>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => void remove()}>
          <Trash2 size={15} /> Excluir
        </Button>
        {!meeting.event_id && (
          <Button variant="outline" size="sm" onClick={() => void addToCalendar()}>
            <CalendarPlus size={15} /> Colocar no calendário
          </Button>
        )}
        <span className="ml-auto text-sm text-slate-500">{saved ? "Tudo salvo" : "Alterações não salvas"}</span>
        <Button disabled={saved} onClick={() => void save()}>
          <Save size={16} /> Salvar ata
        </Button>
      </div>
    </Card>
  );
}
