import type { FastifyInstance } from "fastify";
import { authRoutes } from "@/modules/auth/auth.routes.js";
import { commentRoutes } from "@/modules/comments/comments.routes.js";
import { projectRoutes } from "@/modules/projects/projects.routes.js";
import { taskRoutes } from "@/modules/tasks/tasks.routes.js";

export async function routes(app: FastifyInstance) {
  app.get("/health", async () => ({
    status: "ok",
  }));

  await app.register(authRoutes, { prefix: "/api" });
  await app.register(projectRoutes, { prefix: "/api" });
  await app.register(taskRoutes, { prefix: "/api" });
  await app.register(commentRoutes, { prefix: "/api" });
}