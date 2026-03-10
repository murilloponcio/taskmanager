import { ProjectRole } from "@/generated/prisma/client.js";
import { z } from "zod";

export const addProjectMemberSchema = z.object({
  email: z.email().toLowerCase(),
  role: z.nativeEnum(ProjectRole).default(ProjectRole.MEMBER),
});

export const membershipParamsSchema = z.object({
  projectId: z.string().min(1),
});

export type AddProjectMemberInput = z.infer<typeof addProjectMemberSchema>;
