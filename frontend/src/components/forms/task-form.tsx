"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ApiError, apiRequest } from "@/lib/api/client";
import { taskFormSchema, type TaskFormValues } from "@/lib/validators/forms";
import type { BoardColumn, ProjectMember, Task } from "@/types/domain";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

type TaskFormProps = {
  projectId: string;
  columns: BoardColumn[];
  members: ProjectMember[];
  task?: Task;
  onSaved: () => Promise<void> | void;
};

export function TaskForm({ projectId, columns, members, task, onSaved }: TaskFormProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      priority: task?.priority ?? "MEDIUM",
      columnId: task?.columnId ?? columns[0]?.id ?? "",
      assigneeId: task?.assigneeId ?? "",
    },
  });

  async function onSubmit(values: TaskFormValues) {
    form.clearErrors("root");

    try {
      if (task) {
        await apiRequest(`/tasks/${task.id}`, {
          method: "PATCH",
          body: {
            title: values.title,
            description: values.description || undefined,
            priority: values.priority,
            assigneeId: values.assigneeId || null,
          },
        });
      } else {
        await apiRequest(`/projects/${projectId}/tasks`, {
          method: "POST",
          body: {
            ...values,
            description: values.description || undefined,
            assigneeId: values.assigneeId || undefined,
          },
        });
      }

      if (!task) {
        form.reset({
          title: "",
          description: "",
          priority: "MEDIUM",
          columnId: columns[0]?.id ?? "",
          assigneeId: "",
        });
      }

      await onSaved();
    } catch (error) {
      form.setError("root", {
        message: error instanceof ApiError ? error.message : "Nao foi possivel salvar a tarefa.",
      });
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-[color:var(--foreground)]">{task ? "Editar tarefa" : "Nova tarefa"}</h2>
        <p className="text-sm text-[color:var(--muted)]">
          {task ? "Atualize os detalhes da atividade selecionada." : "Crie uma tarefa em qualquer coluna do board."}
        </p>
      </div>

      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="task-title">
            Titulo
          </label>
          <Input id="task-title" placeholder="Ex.: Implementar onboarding" {...form.register("title")} />
          <p className="text-sm text-rose-600">{form.formState.errors.title?.message}</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="task-description">
            Descricao
          </label>
          <Textarea
            id="task-description"
            placeholder="Descreva objetivo, contexto e observacoes"
            {...form.register("description")}
          />
          <p className="text-sm text-rose-600">{form.formState.errors.description?.message}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="task-priority">
              Prioridade
            </label>
            <Select id="task-priority" {...form.register("priority")}>
              <option value="LOW">Baixa</option>
              <option value="MEDIUM">Media</option>
              <option value="HIGH">Alta</option>
            </Select>
          </div>

          {!task ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="task-column">
                Coluna
              </label>
              <Select id="task-column" {...form.register("columnId")}>
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="task-assignee">
            Responsavel
          </label>
          <Select id="task-assignee" {...form.register("assigneeId")}>
            <option value="">Sem responsavel</option>
            {members.map((member) => (
              <option key={member.id} value={member.userId}>
                {member.user.name} ({member.role})
              </option>
            ))}
          </Select>
        </div>

        <p className="text-sm text-rose-600">{form.formState.errors.root?.message}</p>

        <Button disabled={form.formState.isSubmitting} type="submit">
          {form.formState.isSubmitting ? "Salvando..." : task ? "Salvar alteracoes" : "Criar tarefa"}
        </Button>
      </form>
    </Card>
  );
}
