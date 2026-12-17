import { useState, type ReactNode } from "react";
import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { supabase } from "../lib/supabase";
import type { Task, TaskStatus } from "../lib/types";
import { STATUS, STATUS_ORDER, cx } from "../lib/utils";
import { useUi } from "../lib/ui-state";
import { useData } from "../lib/data";
import TaskCard from "./TaskCard";

export default function KanbanBoard({ tasks, ownerForNew }: { tasks: Task[]; ownerForNew?: string }) {
  const { openNewTask } = useUi();
  const { refresh } = useData();
  const [optimistic, setOptimistic] = useState<Record<string, TaskStatus>>({});
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  const statusOf = (t: Task) => optimistic[t.id] ?? t.status;

  async function onDragEnd(e: DragEndEvent) {
    const id = String(e.active.id);
    const to = e.over?.id as TaskStatus | undefined;
    const t = tasks.find((x) => x.id === id);
    if (!t || !to || statusOf(t) === to) return;
    setOptimistic((o) => ({ ...o, [id]: to }));
    await supabase.from("tasks").update({ status: to }).eq("id", id);
    await refresh("tasks");
    setOptimistic((o) => {
      const n = { ...o };
      delete n[id];
      return n;
    });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={(e) => void onDragEnd(e)}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATUS_ORDER.map((s) => {
          const col = tasks.filter((t) => statusOf(t) === s);
          return (
            <Column key={s} status={s} count={col.length} onAdd={() => openNewTask({ status: s, owner_id: ownerForNew })}>
              {col.map((t) => (
                <Draggable key={t.id} id={t.id}>
                  <TaskCard task={{ ...t, status: statusOf(t) }} />
                </Draggable>
              ))}
            </Column>
          );
        })}
      </div>
    </DndContext>
  );
}

function Column({ status, count, children, onAdd }: { status: TaskStatus; count: number; children: ReactNode; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div ref={setNodeRef} className={cx("flex min-h-[200px] flex-col rounded-2xl p-3 transition", STATUS[status].col, isOver && "ring-2 ring-green-500")}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold">
          <span className={cx("h-2.5 w-2.5 rounded-full", STATUS[status].dot)} />
          {STATUS[status].label}
          <span className="rounded-full bg-white px-2 text-xs text-slate-500">{count}</span>
        </div>
        <button onClick={onAdd} className="rounded-lg p-1 text-slate-500 hover:bg-white" aria-label="Adicionar tarefa">
          <Plus size={18} />
        </button>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function Draggable({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 30, position: "relative" } : undefined}
      className={cx("touch-manipulation", isDragging && "rotate-1 opacity-90")}
    >
      {children}
    </div>
  );
}
