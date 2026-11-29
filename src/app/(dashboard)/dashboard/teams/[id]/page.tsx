import type { Metadata } from "next";
import { TeamDetailView } from "@/components/teams/team-detail-view";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage({
  params,
}: PageProps<"/dashboard/teams/[id]">) {
  const { id } = await params;
  return <TeamDetailView id={id} />;
}
