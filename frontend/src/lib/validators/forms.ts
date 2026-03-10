import { z } from "zod";

export const loginFormSchema = z.object({
  email: z.email("Informe um email valido."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

export const registerFormSchema = z.object({
  name: z.string().min(2, "Informe pelo menos 2 caracteres."),
  email: z.email("Informe um email valido."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

export const projectFormSchema = z.object({
  name: z.string().min(3, "Informe pelo menos 3 caracteres."),
  description: z.string().max(500, "Use no maximo 500 caracteres.").optional(),
});

export const taskFormSchema = z.object({
  title: z.string().min(3, "Informe pelo menos 3 caracteres."),
  description: z.string().max(2000, "Use no maximo 2000 caracteres.").optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  columnId: z.string().min(1, "Selecione uma coluna."),
  assigneeId: z.string().optional(),
});

export const commentFormSchema = z.object({
  content: z.string().min(1, "Escreva um comentario.").max(1000, "Comentario muito longo."),
});

export const memberFormSchema = z.object({
  email: z.email("Informe um email valido."),
  role: z.enum(["OWNER", "MEMBER"]),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type TaskFormValues = z.infer<typeof taskFormSchema>;
export type CommentFormValues = z.infer<typeof commentFormSchema>;
export type MemberFormValues = z.infer<typeof memberFormSchema>;
