import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";
import type { Priority, Task, TaskStatus } from "../lib/types";
import { PRIORITY, STATUS } from "../lib/utils";
import { Avatar, Button, Field, MemberSelect, Modal, inputCls } from "./ui";

interface Similar {
  id: string;
  title: string;
  owner_id: string;
  status: TaskStatus;
}

export function HelpersPicker({ value, onChange, exclude }: { value: string[]; onChange: (v: string[]) => void; exclude?: string }) {
  const { members } = useData();
  return (
    <div className="flex flex-wrap gap-1.5">
      {members
        .filter((m) => m.active && m.id !== exclude)
        .map((m) => {
          const on = value.includes(m.id);
          return (
            <button
              type="button"
              key={m.id}
              onClick={() => onChange(on ? value.filter((x) => x !== m.id) : [...value, m.id])}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${on ? "border-transparent text-white" : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"}`}
              style={on ? { background: m.color } : undefined}
            >
              {m.name}
            </button>
          );
        })}
    </div>
  );
}

export default function TaskForm({
  open,
  onClose,
  defaults,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  defaults?: Partial<Task>;
  onCreated?: (id: string) => void;
}) {
  const { me } = useAuth();
  const { members, goals, memberById, refresh } = useData();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState("");
  const [helpers, setHelpers] = useState<string[]>([]);
  const [status, setStatus] = useState<TaskStatus>("pendente");
  const [priority, setPriority] = useState<Priority>("media");
  const [start, setStart] = useState("");
  const [due, setDue] = useState("");
  const [goal, setGoal] = useState("");
  const [similar, setSimilar] = useState<Similar[]>([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(defaults?.title ?? "");
    setDescription(defaults?.description ?? "");
    setOwner(defaults?.owner_id ?? me?.id ?? members[0]?.id ?? "");
    setHelpers(defaults?.helpers ?? []);
    setStatus(defaults?.status ?? "pendente");
    setPriority(defaults?.priority ?? "media");
    setStart(defaults?.start_date ?? "");
    setDue(defaults?.due_date ?? "");
    setGoal(defaults?.goal_id ?? "");
    setSimilar([]);
    setErr(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Aviso anti-duplicação: procura tarefas abertas com título parecido.
  useEffect(() => {
    if (!open || title.trim().length < 4) {
      setSimilar([]);
      return;
    }
    const h = window.setTimeout(async () => {
      const { data } = await supabase.rpc("similar_open_tasks", { q: title.trim() });
      setSimilar((data as Similar[] | null) ?? []);
    }, 400);
    return () => window.clearTimeout(h);
  }, [title, open]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !owner) return;
    if (start && due && start > due) {
      setErr("A data de início precisa ser antes do prazo.");
      return;
    }
    setSaving(true);
    setErr(null);
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title: title.trim(),
        description: description.trim(),
        owner_id: owner,
        helpers: helpers.filter((h) => h !== owner),
        status,
        priority,
        start_date: start || null,
        due_date: due || null,
        goal_id: goal || null,
      })
      .select("id")
      .single();
    setSaving(false);
    if (error) {
      setErr(error.message);
      return;
    }
    await refresh("tasks");
    onClose();
    if (data) onCreated?.(data.id);
  }

  return (
    <Modal open={open} onClose={onClose} title="Nova tarefa">
      <form onSubmit={submit} className="space-y-4">
        <Field label="O que precisa ser feito?">
          <input autoFocus required maxLength={200} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Confirmar se o repasse caiu na conta" />
        </Field>
        {similar.length > 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-800">
              <AlertTriangle size={16} /> Já existe algo parecido — evite trabalho duplicado:
            </div>
            <ul className="space-y-1">
              {similar.map((s) => (
                <li key={s.id} className="flex items-center gap-2 text-amber-900">
                  <Avatar member={memberById.get(s.owner_id)} size={20} />
                  <span className="font-medium">{s.title}</span>
                  <span className="text-amber-700">
                    — {memberById.get(s.owner_id)?.name}, {STATUS[s.status].label.toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Responsável">
            <MemberSelect members={members.filter((m) => m.active)} value={owner} onChange={setOwner} />
          </Field>
          <Field label="Status">
            <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
              {(Object.keys(STATUS) as TaskStatus[]).map((k) => (
                <option key={k} value={k}>{STATUS[k].label}</option>
              ))}
            </select>
          </Field>
          <Field label="Início (opcional)">
            <input type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="Prazo">
            <input type="date" className={inputCls} value={due} onChange={(e) => setDue(e.target.value)} />
          </Field>
          <Field label="Prioridade">
            <select className={inputCls} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {(Object.keys(PRIORITY) as Priority[]).map((k) => (
                <option key={k} value={k}>{PRIORITY[k].label}</option>
              ))}
            </select>
          </Field>
          <Field label="Meta (opcional)">
            <select className={inputCls} value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="">— nenhuma —</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Quem ajuda (opcional)">
          <HelpersPicker value={helpers} onChange={setHelpers} exclude={owner} />
        </Field>
        <Field label="Detalhes (opcional)">
          <textarea maxLength={5000} rows={3} className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving || !title.trim()}>{saving ? "Salvando…" : "Criar tarefa"}</Button>
        </div>
      </form>
    </Modal>
  );
}
