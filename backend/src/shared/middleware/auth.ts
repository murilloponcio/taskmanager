import type { FastifyReply, FastifyRequest } from "fastify";
import { AppError } from "@/shared/errors/app-error.js";
import type { AuthTokenPayload } from "@/shared/types/auth.js";

function extractToken(request: FastifyRequest) {
  const header = request.headers.authorization;

  if (header?.startsWith("Bearer ")) {
    return header.slice(7);
  }

  return request.cookies.token;
}

export async function ensureAuthenticated(request: FastifyRequest, _reply: FastifyReply) {
  const token = extractToken(request);

  if (!token) {
    throw new AppError("Nao autenticado.", 401, "UNAUTHORIZED");
  }

  let payload: AuthTokenPayload;

  try {
    payload = request.server.jwt.verify<AuthTokenPayload>(token);
  } catch {
    throw new AppError("Token invalido ou expirado.", 401, "INVALID_TOKEN");
  }

  request.authUser = {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
  };
}
