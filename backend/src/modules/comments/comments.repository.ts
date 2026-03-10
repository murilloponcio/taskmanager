import type { Prisma } from "@/generated/prisma/client.js";
import { prisma } from "@/lib/prisma.js";

export class CommentsRepository {
  findTaskById(taskId: string) {
    return prisma.task.findUnique({
      where: { id: taskId },
      select: {
        id: true,
        projectId: true,
      },
    });
  }

  listByTask(taskId: string) {
    return prisma.comment.findMany({
      where: { taskId },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  createComment(data: Prisma.CommentUncheckedCreateInput) {
    return prisma.comment.create({
      data,
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }
}
