import type { Metadata } from "next";
import { OrganizationDetailView } from "@/components/organizations/organization-detail-view";

export const metadata: Metadata = { title: "Organization" };

export default async function OrganizationPage({
  params,
}: PageProps<"/dashboard/organizations/[id]">) {
  const { id } = await params;
  return <OrganizationDetailView id={id} />;
}
