"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FolderKanban, Users } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api/client";
import { CreateProjectForm } from "@/components/forms/create-project-form";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import type { ProjectSummary, User } from "@/types/domain";

type DashboardPayload = {
  projects: ProjectSummary[];
};

type MePayload = {
  user: User;
};

export function DashboardPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [me, projectList] = await Promise.all([
        apiRequest<MePayload>("/auth/me"),
        apiRequest<DashboardPayload>("/projects"),
      ]);

      setCurrentUser(me.user);
      setProjects(projectList.projects);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Nao foi possivel carregar os projetos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        <div className="flex flex-col gap-2 rounded-2xl bg-[color:var(--hero)] p-6 text-[color:var(--hero-foreground)]">
          <p className="text-sm text-slate-300">Bem-vindo{currentUser ? `, ${currentUser.name}` : ""}</p>
          <h2 className="text-3xl font-semibold">Gerencie projetos, tarefas e comentarios em um unico lugar.</h2>
          <p className="max-w-2xl text-sm text-slate-300">
            Crie projetos, acompanhe o andamento em Kanban e convide membros com permissoes basicas.
          </p>
        </div>

        {loading ? <p className="text-sm text-[color:var(--muted)]">Carregando projetos...</p> : null}
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <Link href={`/projects/${project.id}`} key={project.id}>
              <Card className="h-full p-5 transition hover:border-sky-300 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[color:var(--foreground)]">{project.name}</h3>
                    <p className="mt-2 text-sm text-[color:var(--muted)]">
                      {project.description || "Projeto sem descricao detalhada."}
                    </p>
                  </div>
                  <Badge tone={project.ownerId === currentUser?.id ? "warning" : "default"}>
                    {project.ownerId === currentUser?.id ? "Owner" : "Shared"}
                  </Badge>
                </div>

                <div className="mt-5 grid gap-3 text-sm text-[color:var(--muted)] sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="h-4 w-4" />
                    <span>{project._count.tasks} tarefas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>{project._count.members} membros</span>
                  </div>
                </div>

                <p className="mt-4 text-xs text-[color:var(--muted)]/80">Criado em {formatDate(project.createdAt)}</p>
              </Card>
            </Link>
          ))}
        </div>

        {!loading && !projects.length ? (
          <Card className="p-5">
            <p className="text-sm text-[color:var(--muted)]">Nenhum projeto ainda. Crie o primeiro ao lado.</p>
          </Card>
        ) : null}
      </section>

      <aside className="space-y-4">
        <CreateProjectForm onCreated={loadDashboard} />
      </aside>
    </div>
  );
}
