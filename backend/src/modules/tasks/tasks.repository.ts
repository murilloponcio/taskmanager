import type { Prisma } from "@/generated/prisma/client.js";
import { prisma } from "@/lib/prisma.js";

type TransactionClient = Prisma.TransactionClient;

export class TasksRepository {
  findColumnById(columnId: string) {
    return prisma.boardColumn.findUnique({
      where: { id: columnId },
    });
  }

  findTaskById(taskId: string) {
    return prisma.task.findUnique({
      where: { id: taskId },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        assignee: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  findTaskWithComments(taskId: string) {
    return prisma.task.findUnique({
      where: { id: taskId },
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
    });
  }

  findTasksByColumn(columnId: string, tx?: TransactionClient) {
    const client = tx ?? prisma;

    return client.task.findMany({
      where: { columnId },
      orderBy: {
        position: "asc",
      },
    });
  }

  getMaxPosition(columnId: string) {
    return prisma.task.aggregate({
      where: { columnId },
      _max: {
        position: true,
      },
    });
  }

  createTask(data: Prisma.TaskUncheckedCreateInput) {
    return prisma.task.create({
      data,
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
    });
  }

  updateTask(taskId: string, data: Prisma.TaskUncheckedUpdateInput) {
    return prisma.task.update({
      where: { id: taskId },
      data,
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
    });
  }

  async runTransaction<T>(callback: (tx: TransactionClient) => Promise<T>) {
    return prisma.$transaction((tx: TransactionClient) => callback(tx));
  }

  async persistColumnOrder(tx: TransactionClient, columnId: string, taskIds: string[]) {
    await Promise.all(
      taskIds.map((taskId, position) =>
        tx.task.update({
          where: { id: taskId },
          data: { columnId, position },
        })
      )
    );
  }
}
