import type { ProjectRole } from "@/generated/prisma/client.js";
import { prisma } from "@/lib/prisma.js";

export class MembershipsRepository {
  findProjectMember(projectId: string, userId: string) {
    return prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        project: {
          select: { id: true, name: true, ownerId: true },
        },
      },
    });
  }

  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    });
  }

  addProjectMember(input: {
    projectId: string;
    userId: string;
    addedById: string;
    role: ProjectRole;
  }) {
    return prisma.projectMember.create({
      data: input,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}
