import { AppError } from "@/shared/errors/app-error.js";
import type { CreateTaskInput, MoveTaskInput, UpdateTaskInput } from "@/modules/tasks/tasks.schemas.js";
import { MembershipsService } from "@/modules/memberships/memberships.service.js";
import { TasksRepository } from "@/modules/tasks/tasks.repository.js";

export class TasksService {
  constructor(
    private readonly tasksRepository = new TasksRepository(),
    private readonly membershipsService = new MembershipsService()
  ) {}

  async createTask(projectId: string, currentUserId: string, input: CreateTaskInput) {
    await this.membershipsService.ensureMember(projectId, currentUserId);

    if (input.assigneeId) {
      await this.membershipsService.ensureMember(projectId, input.assigneeId);
    }

    const column = await this.tasksRepository.findColumnById(input.columnId);

    if (!column || column.projectId !== projectId) {
      throw new AppError("Coluna invalida para este projeto.", 400, "INVALID_COLUMN");
    }

    const maxPosition = await this.tasksRepository.getMaxPosition(column.id);

    const createData = {
      projectId,
      columnId: column.id,
      creatorId: currentUserId,
      title: input.title,
      priority: input.priority,
      position: (maxPosition._max.position ?? -1) + 1,
      ...(input.assigneeId ? { assigneeId: input.assigneeId } : {}),
      ...(input.description ? { description: input.description } : {}),
    };

    return this.tasksRepository.createTask(createData);
  }

  async updateTask(taskId: string, currentUserId: string, input: UpdateTaskInput) {
    const task = await this.tasksRepository.findTaskById(taskId);

    if (!task) {
      throw new AppError("Tarefa nao encontrada.", 404, "TASK_NOT_FOUND");
    }

    await this.membershipsService.ensureMember(task.projectId, currentUserId);

    if (input.assigneeId) {
      await this.membershipsService.ensureMember(task.projectId, input.assigneeId);
    }

    const updateData = {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.assigneeId !== undefined ? { assigneeId: input.assigneeId } : {}),
    };

    return this.tasksRepository.updateTask(taskId, updateData);
  }

  async moveTask(taskId: string, currentUserId: string, input: MoveTaskInput) {
    const task = await this.tasksRepository.findTaskById(taskId);

    if (!task) {
      throw new AppError("Tarefa nao encontrada.", 404, "TASK_NOT_FOUND");
    }

    await this.membershipsService.ensureMember(task.projectId, currentUserId);

    const destinationColumn = await this.tasksRepository.findColumnById(input.columnId);

    if (!destinationColumn || destinationColumn.projectId !== task.projectId) {
      throw new AppError("Coluna de destino invalida.", 400, "INVALID_DESTINATION_COLUMN");
    }

    if (task.columnId === destinationColumn.id && task.position === input.position) {
      const currentTask = await this.tasksRepository.findTaskWithComments(taskId);

      if (!currentTask) {
        throw new AppError("Tarefa nao encontrada apos validar movimento.", 404, "TASK_NOT_FOUND");
      }

      return currentTask;
    }

    await this.tasksRepository.runTransaction(async (tx) => {
      const sourceTasks = await this.tasksRepository.findTasksByColumn(task.columnId, tx);

      if (task.columnId === destinationColumn.id) {
        const orderedIds = sourceTasks
          .filter((item: { id: string }) => item.id !== task.id)
          .map((item: { id: string }) => item.id);
        const targetPosition = Math.min(input.position, orderedIds.length);

        orderedIds.splice(targetPosition, 0, task.id);
        await this.tasksRepository.persistColumnOrder(tx, task.columnId, orderedIds);
        return;
      }

      const destinationTasks = await this.tasksRepository.findTasksByColumn(destinationColumn.id, tx);
      const sourceIds = sourceTasks
        .filter((item: { id: string }) => item.id !== task.id)
        .map((item: { id: string }) => item.id);
      const destinationIds = destinationTasks.map((item: { id: string }) => item.id);
      const targetPosition = Math.min(input.position, destinationIds.length);

      destinationIds.splice(targetPosition, 0, task.id);

      await this.tasksRepository.persistColumnOrder(tx, task.columnId, sourceIds);
      await this.tasksRepository.persistColumnOrder(tx, destinationColumn.id, destinationIds);
    });

    const updatedTask = await this.tasksRepository.findTaskWithComments(taskId);

    if (!updatedTask) {
      throw new AppError("Tarefa nao encontrada apos mover.", 404, "TASK_NOT_FOUND");
    }

    return updatedTask;
  }
}
