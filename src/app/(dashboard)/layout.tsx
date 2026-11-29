import { Suspense } from "react";
import { DashboardFrame } from "@/components/dashboard/dashboard-frame";
import { DashboardShellSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { getCurrentUser } from "@/lib/server/session";
import { AuthStoreProvider } from "@/store/auth.store";

// The session read stays out of the layout's top level: the shell skeleton
// prerenders instantly and the verified user streams in behind Suspense.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <SessionShell>{children}</SessionShell>
    </Suspense>
  );
}

async function SessionShell({ children }: { children: React.ReactNode }) {
  // Verified by the backend (/auth/me); redirects to /login if invalid.
  const user = await getCurrentUser();
  return (
    <AuthStoreProvider user={user}>
      <DashboardFrame>{children}</DashboardFrame>
    </AuthStoreProvider>
  );
}
