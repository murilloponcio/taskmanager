import type { FastifyRequest } from "fastify";
import { validateWithSchema } from "@/shared/utils/zod.js";
import { addProjectMemberSchema, membershipParamsSchema } from "@/modules/memberships/memberships.schemas.js";
import { MembershipsService } from "@/modules/memberships/memberships.service.js";

const membershipsService = new MembershipsService();

export async function addProjectMember(request: FastifyRequest) {
  const params = validateWithSchema(membershipParamsSchema, request.params);
  const body = validateWithSchema(addProjectMemberSchema, request.body);

  const member = await membershipsService.addMember(params.projectId, request.authUser.id, body);

  return {
    member,
  };
}
