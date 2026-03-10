"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ApiError, apiRequest } from "@/lib/api/client";
import { memberFormSchema, type MemberFormValues } from "@/lib/validators/forms";
import { Button, Card, Input, Select } from "@/components/ui/primitives";

type MemberFormProps = {
  projectId: string;
  canManage: boolean;
  onAdded: () => Promise<void> | void;
};

export function MemberForm({ projectId, canManage, onAdded }: MemberFormProps) {
  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema),
    defaultValues: {
      email: "",
      role: "MEMBER",
    },
  });

  if (!canManage) {
    return null;
  }

  async function onSubmit(values: MemberFormValues) {
    form.clearErrors("root");

    try {
      await apiRequest(`/projects/${projectId}/members`, {
        method: "POST",
        body: values,
      });

      form.reset({ email: "", role: "MEMBER" });
      await onAdded();
    } catch (error) {
      form.setError("root", {
        message: error instanceof ApiError ? error.message : "Nao foi possivel adicionar o membro.",
      });
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-[color:var(--foreground)]">Convidar membro</h2>
        <p className="text-sm text-[color:var(--muted)]">Adicione pessoas por email com permissao basica ou owner.</p>
      </div>

      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="member-email">
            Email
          </label>
          <Input id="member-email" placeholder="colega@empresa.com" {...form.register("email")} />
          <p className="text-sm text-rose-600">{form.formState.errors.email?.message}</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="member-role">
            Papel
          </label>
          <Select id="member-role" {...form.register("role")}>
            <option value="MEMBER">Member</option>
            <option value="OWNER">Owner</option>
          </Select>
        </div>

        <p className="text-sm text-rose-600">{form.formState.errors.root?.message}</p>

        <Button disabled={form.formState.isSubmitting} type="submit">
          {form.formState.isSubmitting ? "Adicionando..." : "Adicionar membro"}
        </Button>
      </form>
    </Card>
  );
}
