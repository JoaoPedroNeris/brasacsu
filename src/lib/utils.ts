import { format, formatDistanceToNow, parseISO, differenceInCalendarDays, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { EventKind, Priority, Task, TaskStatus, UpdateKind } from "./types";

export const TZ = "America/Denver";

/** Data de hoje (YYYY-MM-DD) no fuso local do navegador. */
export function todayStr(): string {
  return format(new Date(), "yyyy-MM-dd");
}
export function plusDays(n: number): string {
  return format(addDays(new Date(), n), "yyyy-MM-dd");
}

export function fmtDate(d: string | null | undefined, pattern = "dd MMM"): string {
  if (!d) return "";
  return format(parseISO(d), pattern, { locale: ptBR });
}
export function fmtDateTime(d: string): string {
  return format(parseISO(d), "dd MMM, HH:mm", { locale: ptBR });
}
export function fromNow(d: string): string {
  return formatDistanceToNow(parseISO(d), { addSuffix: true, locale: ptBR });
}

/** Texto amigável para o prazo: "hoje", "amanhã", "em 3 dias", "atrasada 2 dias". */
export function dueLabel(due: string | null): string {
  if (!due) return "sem prazo";
  const diff = differenceInCalendarDays(parseISO(due), new Date());
  if (diff === 0) return "hoje";
  if (diff === 1) return "amanhã";
  if (diff === -1) return "ontem";
  if (diff < 0) return `atrasada ${-diff} dias`;
  if (diff <= 7) return `em ${diff} dias`;
  return fmtDate(due);
}

export function isOverdue(t: Pick<Task, "due_date" | "status">): boolean {
  return !!t.due_date && t.status !== "concluida" && t.due_date < todayStr();
}

export const STATUS: Record<TaskStatus, { label: string; dot: string; pill: string; col: string }> = {
  pendente: { label: "Pendente", dot: "bg-slate-400", pill: "bg-slate-100 text-slate-700 ring-slate-200", col: "bg-slate-100" },
  em_andamento: { label: "Em andamento", dot: "bg-amber-400", pill: "bg-amber-50 text-amber-800 ring-amber-200", col: "bg-amber-50" },
  concluida: { label: "Concluída", dot: "bg-green-500", pill: "bg-green-50 text-green-800 ring-green-200", col: "bg-green-50" },
};
export const STATUS_ORDER: TaskStatus[] = ["pendente", "em_andamento", "concluida"];

export const PRIORITY: Record<Priority, { label: string; cls: string }> = {
  baixa: { label: "Baixa", cls: "text-slate-500" },
  media: { label: "Média", cls: "text-blue-600" },
  alta: { label: "Alta", cls: "text-red-600 font-semibold" },
};

export const UPDATE_KIND: Record<UpdateKind, { label: string; emoji: string; cls: string }> = {
  atualizacao: { label: "Atualização", emoji: "💬", cls: "bg-blue-50 border-blue-200" },
  observacao: { label: "Observação", emoji: "📝", cls: "bg-slate-50 border-slate-200" },
  dificuldade: { label: "Dificuldade", emoji: "🚧", cls: "bg-red-50 border-red-200" },
  sistema: { label: "Histórico", emoji: "⚙️", cls: "bg-transparent border-transparent" },
};

export const EVENT_KIND: Record<EventKind, { label: string; color: string }> = {
  evento: { label: "Evento", color: "#15803d" },
  reuniao: { label: "Reunião", color: "#1d4ed8" },
  prazo_externo: { label: "Data importante", color: "#a16207" },
};

const ROLE_SHORT: Record<string, string> = {
  president: "Presidência",
  vice_president: "Vice-presidência",
  secretary: "Secretaria",
  treasurer: "Tesouraria",
  community: "Comunidade",
  partnerships: "Parcerias",
  liaison: "BRASA Liaison",
  design: "Design",
  media: "Mídia",
  advisor: "Conselho",
};
export function shortRole(r?: { key: string; title_pt: string }): string {
  if (!r) return "";
  return ROLE_SHORT[r.key] ?? r.title_pt;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function cx(...xs: (string | false | null | undefined)[]): string {
  return xs.filter(Boolean).join(" ");
}

/** Converte "2027-01-07T18:00" (input datetime-local) <-> ISO. */
export function toLocalInput(iso: string): string {
  return format(parseISO(iso), "yyyy-MM-dd'T'HH:mm");
}
export function fromLocalInput(v: string): string {
  return new Date(v).toISOString();
}
