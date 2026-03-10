import type { FastifyReply, FastifyRequest } from "fastify";
import { env } from "@/types/env.js";
import { validateWithSchema } from "@/shared/utils/zod.js";
import { registerSchema, loginSchema } from "@/modules/auth/auth.schemas.js";
import { AuthService } from "@/modules/auth/auth.service.js";

const authService = new AuthService();

function signToken(request: FastifyRequest, payload: { sub: string; email: string; name: string }) {
  return request.server.jwt.sign(payload, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function setAuthCookie(reply: FastifyReply, token: string) {
  reply.setCookie("token", token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
  });
}

export async function register(request: FastifyRequest, reply: FastifyReply) {
  const input = validateWithSchema(registerSchema, request.body);
  const result = await authService.register(input, (payload) => signToken(request, payload));

  setAuthCookie(reply, result.token);

  return reply.status(201).send(result);
}

export async function login(request: FastifyRequest, reply: FastifyReply) {
  const input = validateWithSchema(loginSchema, request.body);
  const result = await authService.login(input, (payload) => signToken(request, payload));

  setAuthCookie(reply, result.token);

  return reply.send(result);
}

export async function me(request: FastifyRequest) {
  const user = await authService.me(request.authUser.id);

  return {
    user,
  };
}
