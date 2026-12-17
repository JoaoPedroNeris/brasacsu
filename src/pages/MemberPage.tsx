import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Plus } from "lucide-react";
import { useData } from "../lib/data";
import { useUi } from "../lib/ui-state";
import KanbanBoard from "../components/KanbanBoard";
import ActivityFeed from "../components/ActivityFeed";
import { Avatar, Button, Card } from "../components/ui";

export default function MemberPage() {
  const { id } = useParams();
  const { memberById, roleOf, tasks, updates } = useData();
  const { openNewTask } = useUi();
  const [tab, setTab] = useState<"tarefas" | "atribuicoes" | "atividade">("tarefas");
  const m = id ? memberById.get(id) : undefined;
  if (!m) return <p className="text-slate-500">Membro não encontrado.</p>;
  const role = roleOf(m.id);
  const mine = tasks.filter((t) => t.owner_id === m.id || t.helpers.includes(m.id));
  const ids = new Set(mine.map((t) => t.id));
  const feed = updates.filter((u) => ids.has(u.task_id));

  return (
    <div className="space-y-5">
      <Link to="/board" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft size={16} /> Board
      </Link>
      <Card className="flex flex-wrap items-center gap-4 p-5">
        <Avatar member={m} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold">{m.name}</h1>
          <div className="text-slate-600">{role?.title_pt}</div>
          <div className="text-sm text-slate-400">{role?.title_en}</div>
        </div>
        <div className="flex gap-2">
          {m.email && (
            <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">
              <Mail size={16} /> Falar com {m.name.split(" ")[0]}
            </a>
          )}
          <Button onClick={() => openNewTask({ owner_id: m.id })}>
            <Plus size={16} /> Tarefa para {m.name.split(" ")[0]}
          </Button>
        </div>
      </Card>

      <div className="flex gap-1 border-b border-slate-200">
        {([
          ["tarefas", `Tarefas (${mine.length})`],
          ["atribuicoes", "Atribuições do cargo"],
          ["atividade", "Atualizações"],
        ] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === k ? "border-green-700 text-green-800" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === "tarefas" && <KanbanBoard tasks={mine} ownerForNew={m.id} />}
      {tab === "atribuicoes" && role && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <h3 className="mb-2 font-bold">Objetivo do cargo</h3>
            <p className="mb-4 text-sm text-slate-700">{role.objective}</p>
            <h3 className="mb-2 font-bold">Foco principal</h3>
            <p className="text-sm text-slate-700">{role.focus}</p>
          </Card>
          <Card className="p-5">
            <h3 className="mb-2 font-bold">Responsabilidades</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              {role.responsibilities.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </Card>
          <Card className="p-5 md:col-span-2">
            <h3 className="mb-2 font-bold">Planejamento para o semestre</h3>
            <p className="mb-3 text-xs text-slate-500">Clique em um item para transformá-lo em tarefa.</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {role.planning.map((r) => (
                <li key={r}>
                  <button onClick={() => openNewTask({ owner_id: m.id, title: r.replace(/\.$/, "") })} className="w-full rounded-xl border border-slate-200 p-3 text-left text-sm hover:border-green-400 hover:bg-green-50">
                    + {r}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
      {tab === "atividade" && <ActivityFeed items={feed} />}
    </div>
  );
}
