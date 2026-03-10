import { ProjectRole } from "@/generated/prisma/client.js";
import { AppError } from "@/shared/errors/app-error.js";
import type { AddProjectMemberInput } from "@/modules/memberships/memberships.schemas.js";
import { MembershipsRepository } from "@/modules/memberships/memberships.repository.js";

export class MembershipsService {
  constructor(private readonly membershipsRepository = new MembershipsRepository()) {}

  async ensureMember(projectId: string, userId: string) {
    const membership = await this.membershipsRepository.findProjectMember(projectId, userId);

    if (!membership) {
      throw new AppError("Voce nao tem acesso a este projeto.", 403, "FORBIDDEN");
    }

    return membership;
  }

  async ensureOwner(projectId: string, userId: string) {
    const membership = await this.ensureMember(projectId, userId);

    if (membership.role !== ProjectRole.OWNER) {
      throw new AppError("Apenas owners podem executar esta acao.", 403, "OWNER_ONLY");
    }

    return membership;
  }

  async addMember(projectId: string, currentUserId: string, input: AddProjectMemberInput) {
    await this.ensureOwner(projectId, currentUserId);

    const user = await this.membershipsRepository.findUserByEmail(input.email);

    if (!user) {
      throw new AppError("Usuario nao encontrado para o email informado.", 404, "USER_NOT_FOUND");
    }

    const existingMembership = await this.membershipsRepository.findProjectMember(projectId, user.id);

    if (existingMembership) {
      throw new AppError("Usuario ja pertence a este projeto.", 409, "MEMBER_ALREADY_EXISTS");
    }

    return this.membershipsRepository.addProjectMember({
      projectId,
      userId: user.id,
      addedById: currentUserId,
      role: input.role,
    });
  }
}
