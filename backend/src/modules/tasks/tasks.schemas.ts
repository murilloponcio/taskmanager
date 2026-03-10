import { TaskPriority } from "@/generated/prisma/client.js";
import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(2000).optional(),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  columnId: z.string().min(1),
  assigneeId: z.string().min(1).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().max(2000).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  assigneeId: z.string().min(1).nullable().optional(),
});

export const moveTaskSchema = z.object({
  columnId: z.string().min(1),
  position: z.number().int().min(0),
});

export const taskParamsSchema = z.object({
  taskId: z.string().min(1),
});

export const projectTaskParamsSchema = z.object({
  projectId: z.string().min(1),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
