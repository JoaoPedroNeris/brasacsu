import { CalendarDays, MessageSquareWarning, Users } from "lucide-react";
import { useData } from "../lib/data";
import type { Task } from "../lib/types";
import { PRIORITY, cx, dueLabel, isOverdue, shortRole } from "../lib/utils";
import { useUi } from "../lib/ui-state";
import { supabase } from "../lib/supabase";
import { Avatar, StatusPill } from "./ui";

export default function TaskCard({ task, showOwner = true, compact }: { task: Task; showOwner?: boolean; compact?: boolean }) {
  const { memberById, roleOf, updates, refresh } = useData();
  const { openTask } = useUi();
  const owner = memberById.get(task.owner_id);
  const overdue = isOverdue(task);
  const blockers = updates.filter((u) => u.task_id === task.id && u.kind === "dificuldade" && !u.resolved).length;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openTask(task.id)}
      onKeyDown={(e) => e.key === "Enter" && openTask(task.id)}
      className={cx(
        "group cursor-pointer rounded-xl border bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
        overdue ? "border-red-300" : "border-slate-200",
        task.status === "concluida" && "opacity-70",
      )}
      style={{ borderLeftWidth: 4, borderLeftColor: owner?.color ?? "#cbd5e1" }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className={cx("font-medium leading-snug", task.status === "concluida" && "line-through")}>{task.title}</div>
        {task.priority === "alta" && <span className={cx("text-xs", PRIORITY.alta.cls)}>!</span>}
      </div>
      {!compact && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          {showOwner && owner && (
            <span className="inline-flex items-center gap-1.5">
              <Avatar member={owner} size={20} />
              <span className="font-medium text-slate-700">{owner.name}</span>
              <span className="hidden sm:inline">· {shortRole(roleOf(owner.id))}</span>
            </span>
          )}
          <span className={cx("inline-flex items-center gap-1", overdue && "font-semibold text-red-600")}>
            <CalendarDays size={13} /> {dueLabel(task.due_date)}
          </span>
          {task.helpers.length > 0 && (
            <span className="inline-flex items-center gap-1" title={task.helpers.map((h) => memberById.get(h)?.name).join(", ")}>
              <Users size={13} /> +{task.helpers.length}
            </span>
          )}
          {blockers > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-red-600">
              <MessageSquareWarning size={13} /> {blockers} dificuldade{blockers > 1 ? "s" : ""}
            </span>
          )}
        </div>
      )}
      <div className="mt-2" onClick={(e) => e.stopPropagation()}>
        <StatusPill size="sm" status={task.status} onChange={(s) => void supabase.from("tasks").update({ status: s }).eq("id", task.id).then(() => refresh("tasks"))} />
      </div>
    </div>
  );
}
