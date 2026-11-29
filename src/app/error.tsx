"use client";

import { ErrorView } from "@/components/shared/error-view";

// Catches errors in top-level layouts, e.g. the dashboard shell when the API is unreachable.
export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main id="main" className="flex flex-1 items-center px-4">
      <ErrorView error={error} retry={retry} />
    </main>
  );
}
