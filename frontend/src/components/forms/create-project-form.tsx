"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ApiError, apiRequest } from "@/lib/api/client";
import { projectFormSchema, type ProjectFormValues } from "@/lib/validators/forms";
import { Button, Card, Input, Textarea } from "@/components/ui/primitives";

type CreateProjectFormProps = {
  onCreated: () => Promise<void> | void;
};

export function CreateProjectForm({ onCreated }: CreateProjectFormProps) {
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  async function onSubmit(values: ProjectFormValues) {
    form.clearErrors("root");

    try {
      await apiRequest("/projects", {
        method: "POST",
        body: {
          ...values,
          description: values.description || undefined,
        },
      });

      form.reset();
      await onCreated();
    } catch (error) {
      form.setError("root", {
        message: error instanceof ApiError ? error.message : "Nao foi possivel criar o projeto.",
      });
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-[color:var(--foreground)]">Novo projeto</h2>
        <p className="text-sm text-[color:var(--muted)]">Crie um workspace com board Kanban e membros.</p>
      </div>

      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="project-name">
            Nome
          </label>
          <Input id="project-name" placeholder="Ex.: Lançamento do produto" {...form.register("name")} />
          <p className="text-sm text-rose-600">{form.formState.errors.name?.message}</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="project-description">
            Descricao
          </label>
          <Textarea
            id="project-description"
            placeholder="Resumo do objetivo do projeto"
            {...form.register("description")}
          />
          <p className="text-sm text-rose-600">{form.formState.errors.description?.message}</p>
        </div>

        <p className="text-sm text-rose-600">{form.formState.errors.root?.message}</p>

        <Button disabled={form.formState.isSubmitting} type="submit">
          {form.formState.isSubmitting ? "Criando..." : "Criar projeto"}
        </Button>
      </form>
    </Card>
  );
}
