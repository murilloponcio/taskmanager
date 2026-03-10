import type { FastifyInstance } from "fastify";
import { ensureAuthenticated } from "@/shared/middleware/auth.js";
import { login, me, register } from "@/modules/auth/auth.controller.js";

export async function authRoutes(app: FastifyInstance) {
  app.post("/auth/register", register);
  app.post("/auth/login", login);
  app.get("/auth/me", { preHandler: ensureAuthenticated }, me);
}
