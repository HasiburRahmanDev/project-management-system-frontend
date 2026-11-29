import type { Metadata } from "next";
import { OrganizationsView } from "@/components/organizations/organizations-view";

export const metadata: Metadata = { title: "Organizations" };

// Thin Server Component wrapper: the list is interactive (create dialog,
// cache invalidation), so data lives in TanStack Query on the client.
export default function OrganizationsPage() {
  return <OrganizationsView />;
}
