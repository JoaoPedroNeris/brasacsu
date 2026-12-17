import { useMemo, useState } from "react";
import { useData } from "../lib/data";
import ActivityFeed from "../components/ActivityFeed";
import { MemberSelect } from "../components/ui";
import { cx } from "../lib/utils";

export default function ActivityPage() {
  const { updates, members, tasks } = useData();
  const [kind, setKind] = useState<"todas" | "pessoais" | "dificuldades">("pessoais");
  const [member, setMember] = useState("");

  const items = useMemo(() => {
    const owner = new Map(tasks.map((t) => [t.id, t.owner_id]));
    return updates.filter((u) => {
      if (kind === "pessoais" && u.kind === "sistema") return false;
      if (kind === "dificuldades" && (u.kind !== "dificuldade" || u.resolved)) return false;
      if (member && u.author_id !== member && owner.get(u.task_id) !== member) return false;
      return true;
    });
  }, [updates, kind, member, tasks]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold">Atividade do board</h1>
        <p className="text-slate-500">O que todo mundo está fazendo, sem precisar perguntar um por um.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {([
          ["pessoais", "Atualizações"],
          ["dificuldades", "Dificuldades abertas"],
          ["todas", "Tudo (inclui histórico)"],
        ] as const).map(([k, l]) => (
          <button key={k} onClick={() => setKind(k)} className={cx("rounded-full px-3 py-1.5 text-sm font-medium ring-1", kind === k ? "bg-green-700 text-white ring-green-700" : "bg-white text-slate-600 ring-slate-300")}>
            {l}
          </button>
        ))}
        <MemberSelect className="ml-auto w-48" members={members} value={member} onChange={setMember} allowAll="Todos" />
      </div>
      <ActivityFeed items={items} limit={200} />
    </div>
  );
}
