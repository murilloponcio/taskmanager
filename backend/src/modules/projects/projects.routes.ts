import type { FastifyInstance } from "fastify";
import { ensureAuthenticated } from "@/shared/middleware/auth.js";
import { addProjectMember } from "@/modules/memberships/memberships.controller.js";
import { createProject, getProject, getProjectBoard, listProjects } from "@/modules/projects/projects.controller.js";

export async function projectRoutes(app: FastifyInstance) {
  app.register(async (protectedApp) => {
    protectedApp.addHook("preHandler", ensureAuthenticated);

    protectedApp.get("/projects", listProjects);
    protectedApp.post("/projects", createProject);
    protectedApp.get("/projects/:projectId", getProject);
    protectedApp.get("/projects/:projectId/board", getProjectBoard);
    protectedApp.post("/projects/:projectId/members", addProjectMember);
  });
}
