import { connection } from "next/server";
import { getApiAvailability } from "@/modules/foundation/get-api-availability";
import { ResourcePlanningWorkspace } from "@/modules/planning-workspace/resource-planning-workspace";
import { listProjects, type ProjectClientError } from "@/modules/projects/project-client";
import type { ProjectSummary } from "@agent-team/contracts";

export default async function Home() {
  await connection();
  const apiAvailability = await getApiAvailability();
  let projects: ProjectSummary[] = [];
  let projectError: ProjectClientError | undefined;
  try {
    projects = (await listProjects()).projects;
  } catch (error) {
    projectError = error as ProjectClientError;
  }

  return <ResourcePlanningWorkspace apiAvailability={apiAvailability} projects={projects} projectError={projectError} />;
}
