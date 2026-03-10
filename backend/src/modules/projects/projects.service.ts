import { AppError } from "@/shared/errors/app-error.js";
import type { CreateProjectInput } from "@/modules/projects/projects.schemas.js";
import { ProjectsRepository } from "@/modules/projects/projects.repository.js";
import { MembershipsService } from "@/modules/memberships/memberships.service.js";

export class ProjectsService {
  constructor(
    private readonly projectsRepository = new ProjectsRepository(),
    private readonly membershipsService = new MembershipsService()
  ) {}

  createProject(userId: string, input: CreateProjectInput) {
    return this.projectsRepository.createProjectWithDefaults(userId, input);
  }

  listProjects(userId: string) {
    return this.projectsRepository.listByUser(userId);
  }

  async getProject(projectId: string, userId: string) {
    await this.membershipsService.ensureMember(projectId, userId);

    const project = await this.projectsRepository.findById(projectId);

    if (!project) {
      throw new AppError("Projeto nao encontrado.", 404, "PROJECT_NOT_FOUND");
    }

    return project;
  }

  async getBoard(projectId: string, userId: string) {
    await this.membershipsService.ensureMember(projectId, userId);

    const project = await this.projectsRepository.getBoard(projectId);

    if (!project) {
      throw new AppError("Projeto nao encontrado.", 404, "PROJECT_NOT_FOUND");
    }

    return project;
  }
}
