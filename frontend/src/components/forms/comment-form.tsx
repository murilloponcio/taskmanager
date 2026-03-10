"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ApiError, apiRequest } from "@/lib/api/client";
import { commentFormSchema, type CommentFormValues } from "@/lib/validators/forms";
import { Button, Textarea } from "@/components/ui/primitives";

type CommentFormProps = {
  taskId: string;
  onCreated: () => Promise<void> | void;
};

export function CommentForm({ taskId, onCreated }: CommentFormProps) {
  const form = useForm<CommentFormValues>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: {
      content: "",
    },
  });

  async function onSubmit(values: CommentFormValues) {
    form.clearErrors("root");

    try {
      await apiRequest(`/tasks/${taskId}/comments`, {
        method: "POST",
        body: values,
      });

      form.reset();
      await onCreated();
    } catch (error) {
      form.setError("root", {
        message: error instanceof ApiError ? error.message : "Nao foi possivel comentar.",
      });
    }
  }

  return (
    <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
      <Textarea placeholder="Escreva um comentario" {...form.register("content")} />
      <p className="text-sm text-rose-600">{form.formState.errors.content?.message ?? form.formState.errors.root?.message}</p>
      <Button disabled={form.formState.isSubmitting} type="submit">
        {form.formState.isSubmitting ? "Enviando..." : "Adicionar comentario"}
      </Button>
    </form>
  );
}
