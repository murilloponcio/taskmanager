import { ProjectBoardPage } from "@/components/kanban/project-board-page";

export default async function ProjectRoute({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectBoardPage projectId={projectId} />;
}
