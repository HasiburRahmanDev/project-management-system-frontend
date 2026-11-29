import type { Metadata } from "next";
import { ProjectDetailView } from "@/components/projects/project-detail-view";

export const metadata: Metadata = { title: "Project" };

export default async function ProjectPage({
  params,
}: PageProps<"/dashboard/projects/[id]">) {
  const { id } = await params;
  // Board is highly interactive (drag & drop, optimistic updates, filters), so it's a Client Component.
  return <ProjectDetailView id={id} />;
}
