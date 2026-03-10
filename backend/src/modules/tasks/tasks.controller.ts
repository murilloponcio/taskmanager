import type { FastifyRequest } from "fastify";
import { validateWithSchema } from "@/shared/utils/zod.js";
import {
  createTaskSchema,
  moveTaskSchema,
  projectTaskParamsSchema,
  taskParamsSchema,
  updateTaskSchema,
} from "@/modules/tasks/tasks.schemas.js";
import { TasksService } from "@/modules/tasks/tasks.service.js";

const tasksService = new TasksService();

export async function createTask(request: FastifyRequest) {
  const params = validateWithSchema(projectTaskParamsSchema, request.params);
  const body = validateWithSchema(createTaskSchema, request.body);

  const task = await tasksService.createTask(params.projectId, request.authUser.id, body);

  return {
    task,
  };
}

export async function updateTask(request: FastifyRequest) {
  const params = validateWithSchema(taskParamsSchema, request.params);
  const body = validateWithSchema(updateTaskSchema, request.body);

  const task = await tasksService.updateTask(params.taskId, request.authUser.id, body);

  return {
    task,
  };
}

export async function moveTask(request: FastifyRequest) {
  const params = validateWithSchema(taskParamsSchema, request.params);
  const body = validateWithSchema(moveTaskSchema, request.body);

  const task = await tasksService.moveTask(params.taskId, request.authUser.id, body);

  return {
    task,
  };
}
