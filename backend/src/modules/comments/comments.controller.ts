import type { FastifyRequest } from "fastify";
import { validateWithSchema } from "@/shared/utils/zod.js";
import { createCommentSchema, taskCommentParamsSchema } from "@/modules/comments/comments.schemas.js";
import { CommentsService } from "@/modules/comments/comments.service.js";

const commentsService = new CommentsService();

export async function listTaskComments(request: FastifyRequest) {
  const params = validateWithSchema(taskCommentParamsSchema, request.params);
  const comments = await commentsService.listTaskComments(params.taskId, request.authUser.id);

  return {
    comments,
  };
}

export async function createComment(request: FastifyRequest) {
  const params = validateWithSchema(taskCommentParamsSchema, request.params);
  const body = validateWithSchema(createCommentSchema, request.body);
  const comment = await commentsService.createComment(params.taskId, request.authUser.id, body);

  return {
    comment,
  };
}
