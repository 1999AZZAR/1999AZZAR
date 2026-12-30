import ProjectsClient from '@/components/pages/projects-client';
import { getProjects } from '@/lib/github-projects.server';

export const revalidate = 3600;

export default async function ProjectsPage() {
  const projects = await getProjects();
  return <ProjectsClient initialProjects={projects} />;
}
