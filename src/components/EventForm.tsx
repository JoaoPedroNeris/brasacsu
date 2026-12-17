import { useEffect, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useData } from "../lib/data";
import type { EventKind } from "../lib/types";
import { EVENT_KIND, fromLocalInput, toLocalInput } from "../lib/utils";
import { Button, Field, Modal, inputCls } from "./ui";

export default function EventForm({
  open,
  onClose,
  eventId,
  defaultDate,
}: {
  open: boolean;
  onClose: () => void;
  eventId?: string | null;
  defaultDate?: string;
}) {
  const { events, refresh } = useData();
  const existing = eventId ? events.find((e) => e.id === eventId) : undefined;
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<EventKind>("evento");
  const [allDay, setAllDay] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErr(null);
    if (existing) {
      setTitle(existing.title);
      setKind(existing.kind);
      setAllDay(existing.all_day);
      setStart(toLocalInput(existing.starts_at));
      setEnd(existing.ends_at ? toLocalInput(existing.ends_at) : "");
      setLocation(existing.location);
      setDescription(existing.description);
    } else {
      const d = defaultDate ?? new Date().toISOString().slice(0, 10);
      setTitle("");
      setKind("evento");
      setAllDay(false);
      setStart(`${d}T18:00`);
      setEnd(`${d}T19:00`);
      setLocation("");
      setDescription("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, eventId]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const startIso = allDay ? fromLocalInput(`${start.slice(0, 10)}T00:00`) : fromLocalInput(start);
    const endIso = !allDay && end ? fromLocalInput(end) : null;
    if (endIso && endIso < startIso) {
      setErr("O fim precisa ser depois do início.");
      return;
    }
    setSaving(true);
    const row = { title: title.trim(), kind, all_day: allDay, starts_at: startIso, ends_at: endIso, location: location.trim(), description: description.trim() };
    const { error } = existing
      ? await supabase.from("events").update(row).eq("id", existing.id)
      : await supabase.from("events").insert(row);
    setSaving(false);
    if (error) setErr(error.message);
    else {
      void refresh("events");
      onClose();
    }
  }

  async function remove() {
    if (!existing || !confirm(`Excluir "${existing.title}"?`)) return;
    const { error } = await supabase.from("events").delete().eq("id", existing.id);
    if (error) setErr(error.message);
    else {
      void refresh("events");
      onClose();
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={existing ? "Editar evento" : "Novo evento"}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Título">
          <input autoFocus required maxLength={200} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tipo">
            <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as EventKind)}>
              {(Object.keys(EVENT_KIND) as EventKind[]).map((k) => (
                <option key={k} value={k}>{EVENT_KIND[k].label}</option>
              ))}
            </select>
          </Field>
          <label className="mt-6 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} /> Dia inteiro
          </label>
          {allDay ? (
            <Field label="Data">
              <input type="date" required className={inputCls} value={start.slice(0, 10)} onChange={(e) => setStart(`${e.target.value}T00:00`)} />
            </Field>
          ) : (
            <>
              <Field label="Início">
                <input type="datetime-local" required className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
              </Field>
              <Field label="Fim">
                <input type="datetime-local" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} />
              </Field>
            </>
          )}
        </div>
        <Field label="Local">
          <input maxLength={300} className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
        <Field label="Descrição">
          <textarea rows={3} maxLength={5000} className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <div className="flex items-center justify-between">
          {existing ? (
            <Button type="button" variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => void remove()}>
              <Trash2 size={15} /> Excluir
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving || !title.trim()}>Salvar</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
