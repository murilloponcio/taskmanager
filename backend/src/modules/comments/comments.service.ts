import { AppError } from "@/shared/errors/app-error.js";
import type { CreateCommentInput } from "@/modules/comments/comments.schemas.js";
import { CommentsRepository } from "@/modules/comments/comments.repository.js";
import { MembershipsService } from "@/modules/memberships/memberships.service.js";

export class CommentsService {
  constructor(
    private readonly commentsRepository = new CommentsRepository(),
    private readonly membershipsService = new MembershipsService()
  ) {}

  async listTaskComments(taskId: string, currentUserId: string) {
    const task = await this.commentsRepository.findTaskById(taskId);

    if (!task) {
      throw new AppError("Tarefa nao encontrada.", 404, "TASK_NOT_FOUND");
    }

    await this.membershipsService.ensureMember(task.projectId, currentUserId);
    return this.commentsRepository.listByTask(taskId);
  }

  async createComment(taskId: string, currentUserId: string, input: CreateCommentInput) {
    const task = await this.commentsRepository.findTaskById(taskId);

    if (!task) {
      throw new AppError("Tarefa nao encontrada.", 404, "TASK_NOT_FOUND");
    }

    await this.membershipsService.ensureMember(task.projectId, currentUserId);

    return this.commentsRepository.createComment({
      taskId,
      authorId: currentUserId,
      content: input.content,
    });
  }
}
