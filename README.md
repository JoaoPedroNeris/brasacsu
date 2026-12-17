# BRASA CSU · Board 2026–2027

Sistema de gestão da diretoria da BRASA CSU: calendário com prazos, metas e eventos; tracking das
tarefas de cada membro (status, atualizações, observações e dificuldades); visão do board inteiro;
reuniões e atas; lembretes diários por email.

**Site:** https://brasa-csu-board.netlify.app

## Como usar (para o board)

| Tela | Para quê |
|---|---|
| **Meu painel** | Suas tarefas dos próximos 30 dias (atrasadas / esta semana / depois), suas dificuldades abertas, próximos eventos, suas metas e as atribuições do seu cargo. |
| **Calendário** | Tarefas (cor = responsável), eventos, reuniões e metas. Clique num dia para criar; arraste para mudar a data. Filtre por membro. |
| **Tarefas** | Kanban (arraste entre Pendente / Em andamento / Concluída) ou lista. Filtros: próximos 30 dias, atrasadas, com dificuldade, membro, área. |
| **Board** | Um card por membro: o que está fazendo agora, quantas tarefas em cada status, atrasos e dificuldades. Clique para ver tudo da pessoa e o botão **Falar com…**. |
| **Metas** | Progresso calculado pelas tarefas ligadas a cada meta. |
| **Reuniões & Atas** | Modelo padrão de pauta/ata, checklist de presença e decisões. |
| **Atividade** | Feed de atualizações de todo mundo — acompanhe as áreas sem perguntar um por um. |
| **Busca no topo** | "Quem cuida de…?": digite parte do assunto e veja de quem é a tarefa. |

- Ao criar uma tarefa, o sistema avisa se já existe uma parecida (evita trabalho duplicado).
- Toda mudança de status, responsável ou prazo fica registrada no histórico da tarefa.
- Tudo atualiza em tempo real para todos.

## Admin: dar acesso a alguém

1. Entre como admin (Laura ou João Pedro) → **Admin**.
2. Preencha o email da pessoa e clique em **Criar acesso**.
3. Copie a mensagem com a senha temporária e mande por mensagem privada. No primeiro login a
   pessoa cria a própria senha. Esqueceu a senha? **Resetar senha** gera outra temporária.

O cadastro público é bloqueado no banco: só o admin cria contas.

## Lembretes por email (opcional)

Os lembretes diários (8h de Fort Collins) já estão agendados, mas só enviam depois de configurar o
[Resend](https://resend.com):

1. Crie uma conta no Resend e gere uma API key.
2. No painel do Supabase → **Edge Functions → Secrets**, adicione `RESEND_API_KEY` (e, se tiver um
   domínio verificado no Resend, `REMINDER_FROM`, ex.: `BRASA CSU <board@seudominio.com>`).
   Sem domínio verificado, o Resend só entrega para o email do dono da conta Resend.

**Nunca** coloque essa chave no código, no `.env` do site ou no Netlify — ela fica só no Supabase.

## Desenvolvimento

```bash
cp .env.example .env.local   # preencha URL e a chave *publishable* do Supabase
npm install
npm run dev
```

Estrutura:

```
src/                       app React (Vite + TypeScript + Tailwind)
  pages/                   telas
  components/              TaskDrawer, TaskForm, KanbanBoard, Layout…
  lib/                     supabase client, dados em tempo real, auth, utilitários
supabase/migrations/       schema, RLS, seed, cron, segurança
supabase/functions/        admin-members (contas), daily-reminders (emails)
netlify.toml               build, SPA e cabeçalhos de segurança
```

## Segurança

- O navegador usa só a chave *publishable* do Supabase; o código recusa carregar uma chave secreta.
- Row Level Security em todas as tabelas: só membros ativos do board leem/escrevem; anônimos não
  têm nenhum privilégio. Membros e cargos só são editados por admins.
- Autor de tarefas/atualizações é definido pelo banco (não dá para se passar por outra pessoa);
  ninguém forja entradas do histórico.
- Edge Functions validam o login e checam admin no servidor; CORS restrito ao site.
- `service_role`, o segredo interno do cron (no Vault) e a chave do Resend nunca saem do servidor.
- Cabeçalhos: CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.

Recomendado no painel do Supabase (**Authentication → Providers → Email / Attack Protection**):
desligar "Allow new users to sign up", senha mínima de 10 caracteres e ativar *Leaked password
protection* (plano Pro).
