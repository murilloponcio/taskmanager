import { ColumnKey, ProjectRole } from "@/generated/prisma/client.js";
import { prisma } from "@/lib/prisma.js";

export class ProjectsRepository {
  createProjectWithDefaults(ownerId: string, data: { name: string; description?: string | undefined }) {
    const description = data.description?.trim() ? data.description : null;

    return prisma.project.create({
      data: {
        name: data.name,
        description,
        ownerId,
        members: {
          create: {
            userId: ownerId,
            role: ProjectRole.OWNER,
          },
        },
        columns: {
          create: [
            { key: ColumnKey.TODO, title: "Todo", order: 0 },
            { key: ColumnKey.DOING, title: "Doing", order: 1 },
            { key: ColumnKey.DONE, title: "Done", order: 2 },
          ],
        },
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });
  }

  listByUser(userId: string) {
    return prisma.project.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { tasks: true, members: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  findById(projectId: string) {
    return prisma.project.findUnique({
      where: { id: projectId },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  getBoard(projectId: string) {
    return prisma.project.findUnique({
      where: { id: projectId },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        columns: {
          orderBy: {
            order: "asc",
          },
          include: {
            tasks: {
              orderBy: {
                position: "asc",
              },
              include: {
                creator: {
                  select: { id: true, name: true, email: true },
                },
                assignee: {
                  select: { id: true, name: true, email: true },
                },
                comments: {
                  include: {
                    author: {
                      select: { id: true, name: true, email: true },
                    },
                  },
                  orderBy: {
                    createdAt: "asc",
                  },
                },
              },
            },
          },
        },
      },
    });
  }
}
