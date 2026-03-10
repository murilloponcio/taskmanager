import type { FastifyInstance } from "fastify";
import { ensureAuthenticated } from "@/shared/middleware/auth.js";
import { createTask, moveTask, updateTask } from "@/modules/tasks/tasks.controller.js";

export async function taskRoutes(app: FastifyInstance) {
  app.register(async (protectedApp) => {
    protectedApp.addHook("preHandler", ensureAuthenticated);

    protectedApp.post("/projects/:projectId/tasks", createTask);
    protectedApp.patch("/tasks/:taskId", updateTask);
    protectedApp.patch("/tasks/:taskId/move", moveTask);
  });
}
