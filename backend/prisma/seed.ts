import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, ColumnKey, ProjectRole, TaskPriority } from "../src/generated/prisma/client.js";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/taskmanager",
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const demoName = process.env.DEMO_USER_NAME ?? "Demo User";
  const demoEmail = process.env.DEMO_USER_EMAIL ?? "demo@taskmanager.com";
  const demoPassword = process.env.DEMO_USER_PASSWORD ?? "12345678";

  const passwordHash = await bcrypt.hash(demoPassword, 10);

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: { name: demoName, passwordHash },
    create: {
      name: demoName,
      email: demoEmail,
      passwordHash,
    },
  });

  const existingProject = await prisma.project.findFirst({
    where: { ownerId: user.id, name: "Demo Project" },
  });

  if (existingProject) {
    return;
  }

  const project = await prisma.project.create({
    data: {
      name: "Demo Project",
      description: "Projeto inicial para explorar o board Kanban.",
      ownerId: user.id,
      members: {
        create: {
          userId: user.id,
          role: ProjectRole.OWNER,
        },
      },
      columns: {
        create: [
          { key: ColumnKey.TODO, title: "Todo", order: 0 },
          { key: ColumnKey.DOING, title: "Doing", order: 1 },
          { key: ColumnKey.DONE, title: "Done", order: 2 },
        ],
      },
    },
  });

  const todoColumn = await prisma.boardColumn.findUniqueOrThrow({
    where: {
      projectId_key: {
        projectId: project.id,
        key: ColumnKey.TODO,
      },
    },
  });

  await prisma.task.create({
    data: {
      projectId: project.id,
      columnId: todoColumn.id,
      creatorId: user.id,
      title: "Configurar ambiente",
      description: "Validar variaveis, banco e autenticacao.",
      priority: TaskPriority.HIGH,
      position: 0,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Seed falhou:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
