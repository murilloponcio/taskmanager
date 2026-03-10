import type { FastifyReply, FastifyRequest } from "fastify";
import type { AuthTokenPayload, AuthUser } from "@/shared/types/auth.js";

declare module "fastify" {
  interface FastifyRequest {
    authUser: AuthUser;
  }

  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: AuthTokenPayload;
    user: AuthTokenPayload;
  }
}
