import "dotenv/config";
import { z, ZodError } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().min(1, "HOST nao pode ser vazio").default("0.0.0.0"),
  PORT: z.coerce
    .number()
    .int("PORT deve ser um inteiro")
    .min(1, "PORT deve ser >= 1")
    .max(65535, "PORT deve ser <= 65535")
    .default(5555),
  CORS_ORIGIN: z.string().min(1, "CORS_ORIGIN nao pode ser vazio"),
  DATABASE_URL: z.url("DATABASE_URL deve ser uma URL valida"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET deve ter pelo menos 16 caracteres"),
  JWT_EXPIRES_IN: z.string().min(2, "JWT_EXPIRES_IN nao pode ser vazio").default("7d"),
  DEMO_USER_NAME: z.string().default("Demo User"),
  DEMO_USER_EMAIL: z.email("DEMO_USER_EMAIL deve ser um email valido").default("demo@taskmanager.com"),
  DEMO_USER_PASSWORD: z.string().min(8, "DEMO_USER_PASSWORD deve ter pelo menos 8 caracteres").default("12345678"),
});

export type Env = z.infer<typeof EnvSchema>;

function formatEnvErrors(error: ZodError) {
  return error.issues.map((issue) => {
    const path = issue.path.length ? issue.path.join(".") : "(root)";
    return `- ${path}: ${issue.message}`;
  });
}

export function loadEnv(raw: unknown = process.env): Env {
  const result = EnvSchema.safeParse(raw);

  if (!result.success) {
    console.error("Variaveis de ambiente invalidas na API:");
    for (const line of formatEnvErrors(result.error)) {
      console.error(line);
    }
    process.exit(1);
  }

  return result.data;
}

export const env = loadEnv();