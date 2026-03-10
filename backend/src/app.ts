import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import Fastify from "fastify";
import { env } from "@/types/env.js";
import { ensureAuthenticated } from "@/shared/middleware/auth.js";
import { registerErrorHandler } from "@/shared/errors/error-handler.js";
import { routes } from "@/routes.js";
import type { AuthUser } from "@/shared/types/auth.js";

function getAllowedOrigins() {
  return env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV !== "production",
  });

  await app.register(cookie);
  await app.register(cors, {
    origin: getAllowedOrigins(),
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
  await app.register(jwt, {
    secret: env.JWT_SECRET,
  });

  app.decorate("authenticate", ensureAuthenticated);
  app.decorateRequest("authUser", undefined as unknown as AuthUser);

  registerErrorHandler(app);
  await app.register(routes);

  return app;
}
