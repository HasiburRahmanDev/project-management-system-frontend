import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingsView } from "@/components/bookings/bookings-view";
import { PageSkeleton } from "@/components/dashboard/dashboard-skeleton";

export const metadata: Metadata = { title: "Bookings & billing" };

// The backend's bKash callback redirects to /dashboard/my-projects?status=…,
// so this route name is fixed by the API contract.
export default function BookingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BookingsView />
    </Suspense>
  );
}
