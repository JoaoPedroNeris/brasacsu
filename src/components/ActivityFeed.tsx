import { useData } from "../lib/data";
import { useUi } from "../lib/ui-state";
import type { TaskUpdate } from "../lib/types";
import { UPDATE_KIND, cx, fromNow } from "../lib/utils";
import { Avatar, Empty } from "./ui";

export default function ActivityFeed({ items, limit = 100 }: { items: TaskUpdate[]; limit?: number }) {
  const { memberById, tasks } = useData();
  const { openTask } = useUi();
  if (!items.length) return <Empty>Nenhuma atualização ainda.</Empty>;
  return (
    <ul className="space-y-2">
      {items.slice(0, limit).map((u) => {
        const a = u.author_id ? memberById.get(u.author_id) : undefined;
        const t = tasks.find((x) => x.id === u.task_id);
        const owner = t ? memberById.get(t.owner_id) : undefined;
        const sys = u.kind === "sistema";
        return (
          <li key={u.id}>
            <button
              onClick={() => openTask(u.task_id)}
              className={cx(
                "flex w-full gap-3 rounded-xl border p-3 text-left transition hover:shadow-sm",
                sys ? "border-slate-100 bg-white" : UPDATE_KIND[u.kind].cls,
                u.resolved && "opacity-60",
              )}
            >
              <Avatar member={a} size={sys ? 26 : 34} />
              <div className="min-w-0 flex-1 text-sm">
                <div className="text-slate-500">
                  <span className="font-semibold text-slate-800">{a?.name ?? "Sistema"}</span>{" "}
                  {sys ? "atualizou" : `${UPDATE_KIND[u.kind].emoji} ${UPDATE_KIND[u.kind].label.toLowerCase()} em`}{" "}
                  <span className="font-medium text-slate-700">{t?.title ?? "tarefa"}</span>
                  {owner && owner.id !== a?.id && <span> (de {owner.name})</span>} · {fromNow(u.created_at)}
                  {u.kind === "dificuldade" && u.resolved && <span className="ml-1 text-green-700">✓ resolvida</span>}
                </div>
                <p className={cx("mt-0.5 whitespace-pre-wrap break-words", sys ? "text-xs text-slate-500" : "text-slate-700")}>{u.body}</p>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
