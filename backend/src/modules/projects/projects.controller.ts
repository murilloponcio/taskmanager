import type { FastifyRequest } from "fastify";
import { validateWithSchema } from "@/shared/utils/zod.js";
import { createProjectSchema, projectParamsSchema } from "@/modules/projects/projects.schemas.js";
import { ProjectsService } from "@/modules/projects/projects.service.js";

const projectsService = new ProjectsService();

export async function createProject(request: FastifyRequest) {
  const body = validateWithSchema(createProjectSchema, request.body);
  const project = await projectsService.createProject(request.authUser.id, body);

  return {
    project,
  };
}

export async function listProjects(request: FastifyRequest) {
  const projects = await projectsService.listProjects(request.authUser.id);

  return {
    projects,
  };
}

export async function getProject(request: FastifyRequest) {
  const params = validateWithSchema(projectParamsSchema, request.params);
  const project = await projectsService.getProject(params.projectId, request.authUser.id);

  return {
    project,
  };
}

export async function getProjectBoard(request: FastifyRequest) {
  const params = validateWithSchema(projectParamsSchema, request.params);
  const board = await projectsService.getBoard(params.projectId, request.authUser.id);

  return {
    project: board,
  };
}
