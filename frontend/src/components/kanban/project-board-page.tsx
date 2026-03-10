"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api/client";
import { CommentForm } from "@/components/forms/comment-form";
import { MemberForm } from "@/components/forms/member-form";
import { TaskForm } from "@/components/forms/task-form";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import type { ProjectBoard, User } from "@/types/domain";

type BoardPayload = {
  project: ProjectBoard;
};

type MePayload = {
  user: User;
};

export function ProjectBoardPage({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<ProjectBoard | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [me, board] = await Promise.all([
        apiRequest<MePayload>("/auth/me"),
        apiRequest<BoardPayload>(`/projects/${projectId}/board`),
      ]);

      setCurrentUser(me.user);
      setProject(board.project);
      setSelectedTaskId((currentTaskId) => {
        if (!currentTaskId) {
          return board.project.columns[0]?.tasks[0]?.id ?? null;
        }

        return board.project.columns.some((column) => column.tasks.some((task) => task.id === currentTaskId))
          ? currentTaskId
          : board.project.columns[0]?.tasks[0]?.id ?? null;
      });
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "Nao foi possivel carregar o projeto.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  const selectedTask = useMemo(() => {
    if (!project || !selectedTaskId) {
      return null;
    }

    for (const column of project.columns) {
      const task = column.tasks.find((item) => item.id === selectedTaskId);

      if (task) {
        return task;
      }
    }

    return null;
  }, [project, selectedTaskId]);

  const currentMember = project?.members.find((member) => member.userId === currentUser?.id);
  const canManageMembers = currentMember?.role === "OWNER";

  if (loading) {
    return <p className="text-sm text-[color:var(--muted)]">Carregando board...</p>;
  }

  if (error || !project) {
    return <p className="text-sm text-rose-600">{error ?? "Projeto nao encontrado."}</p>;
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="warning">{currentMember?.role ?? "MEMBER"}</Badge>
              <Badge>{project.columns.reduce((count, column) => count + column.tasks.length, 0)} tarefas</Badge>
              <Badge>{project.members.length} membros</Badge>
            </div>
            <div>
              <h2 className="text-3xl font-semibold text-[color:var(--foreground)]">{project.name}</h2>
              <p className="mt-2 max-w-3xl text-sm text-[color:var(--muted)]">{project.description || "Sem descricao."}</p>
            </div>
            <p className="text-xs text-[color:var(--muted)]/80">
              Owner: {project.owner.name} · Criado em {formatDate(project.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {project.members.map((member) => (
              <Badge key={member.id} tone={member.role === "OWNER" ? "warning" : "default"}>
                {member.user.name}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="space-y-4">
          <KanbanBoard
            project={project}
            onProjectChange={setProject}
            onTaskSelect={(task) => setSelectedTaskId(task.id)}
          />
        </section>

        <aside className="space-y-4">
          <TaskForm columns={project.columns} members={project.members} onSaved={loadProject} projectId={project.id} />
          <MemberForm canManage={canManageMembers} onAdded={loadProject} projectId={project.id} />

          {selectedTask ? (
            <Card className="space-y-5 p-5">
              <div>
                <h3 className="text-lg font-semibold text-[color:var(--foreground)]">Detalhes da tarefa</h3>
                <p className="text-sm text-[color:var(--muted)]">Atualize a tarefa selecionada e acompanhe os comentarios.</p>
              </div>

              <TaskForm
                columns={project.columns}
                members={project.members}
                onSaved={loadProject}
                projectId={project.id}
                task={selectedTask}
              />

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-[color:var(--foreground)]">Comentarios</h4>
                  <p className="text-sm text-[color:var(--muted)]">Converse com a equipe diretamente na tarefa.</p>
                </div>

                <div className="space-y-3">
                  {selectedTask.comments.length ? (
                    selectedTask.comments.map((comment) => (
                      <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-alt)] p-3" key={comment.id}>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-[color:var(--foreground)]">{comment.author.name}</p>
                          <span className="text-xs text-[color:var(--muted)]/80">{formatDate(comment.createdAt)}</span>
                        </div>
                        <p className="mt-2 text-sm text-[color:var(--muted)]">{comment.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[color:var(--muted)]">Nenhum comentario ainda.</p>
                  )}
                </div>

                <CommentForm onCreated={loadProject} taskId={selectedTask.id} />
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <p className="text-sm text-[color:var(--muted)]">Selecione uma tarefa no board para ver detalhes e comentarios.</p>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
