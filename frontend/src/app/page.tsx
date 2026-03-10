export default function Home() {
  return (
    <main className="min-h-screen bg-[color:var(--hero)] px-4 py-10 text-[color:var(--hero-foreground)] sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl flex-col justify-center gap-10 lg:flex-row lg:items-center lg:justify-between">
        <section className="max-w-3xl space-y-6">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-400">Task Manager SaaS</p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-6xl">
            Um Jira simplificado para equipes que precisam sair do caos e entrar em fluxo.
          </h1>
          <p className="max-w-2xl text-lg text-slate-300 dark:text-slate-300">
            Crie projetos, organize tarefas em Kanban, mova cards entre colunas e comente com sua equipe em tempo real
            de trabalho.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              className="inline-flex items-center justify-center rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
              href="/register"
            >
              Criar conta
            </a>
            <a
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white/90 transition hover:border-white/30 hover:bg-white/6"
              href="/login"
            >
              Entrar no dashboard
            </a>
          </div>
        </section>

        <section className="grid max-w-xl gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
            <p className="text-sm font-semibold text-sky-400">Projetos</p>
            <p className="mt-2 text-sm text-slate-300">Crie workspaces por equipe e acompanhe tudo em um board unico.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
            <p className="text-sm font-semibold text-emerald-400">Kanban</p>
            <p className="mt-2 text-sm text-slate-300">Colunas Todo, Doing e Done com drag-and-drop responsivo.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
            <p className="text-sm font-semibold text-amber-400">Prioridades</p>
            <p className="mt-2 text-sm text-slate-300">Defina urgencia, descricao, responsavel e acompanhe o contexto.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
            <p className="text-sm font-semibold text-rose-400">Comentarios</p>
            <p className="mt-2 text-sm text-slate-300">Discuta a execucao da tarefa sem sair do card.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
