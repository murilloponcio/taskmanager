import { buildApp } from "@/app.js";
import { env } from "@/types/env.js";

async function start() {
  try {
    const app = await buildApp();
    await app.listen({
      port: env.PORT,
      host: env.HOST,
    });

    app.log.info(`API rodando em http://${env.HOST}:${env.PORT}`);
  } catch (error) {
    console.error("Erro ao iniciar o servidor:", error);
    process.exit(1);
  }
}

void start();