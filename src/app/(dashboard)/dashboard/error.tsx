"use client";

import { ErrorView } from "@/components/shared/error-view";

// Page-level errors inside the dashboard keep the sidebar and header usable.
export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorView error={error} retry={retry} homeHref="/dashboard" />;
}
