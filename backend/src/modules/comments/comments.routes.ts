import type { FastifyInstance } from "fastify";
import { ensureAuthenticated } from "@/shared/middleware/auth.js";
import { createComment, listTaskComments } from "@/modules/comments/comments.controller.js";

export async function commentRoutes(app: FastifyInstance) {
  app.register(async (protectedApp) => {
    protectedApp.addHook("preHandler", ensureAuthenticated);

    protectedApp.get("/tasks/:taskId/comments", listTaskComments);
    protectedApp.post("/tasks/:taskId/comments", createComment);
  });
}
