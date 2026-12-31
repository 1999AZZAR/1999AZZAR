import ProjectsClient from '@/components/pages/projects-client';
import FeaturedProjects from '@/components/ui/featured-projects';
import { getProjects } from '@/lib/github-projects.server';

export const revalidate = 3600;

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <ProjectsClient
      initialProjects={projects}
      featured={<FeaturedProjects className="section-spacing border-b border-border pb-16 mb-12" />}
    />
  );
}
