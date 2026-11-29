"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

/** Shared body for error.tsx boundaries. */
export function ErrorView({
  error,
  retry,
  homeHref = "/",
}: {
  error: unknown;
  retry: () => void;
  homeHref?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Server Component errors arrive with a generic message in production, so only show ours in dev.
  const message =
    error instanceof Error &&
    (process.env.NODE_ENV === "development" || !("digest" in error))
      ? error.message
      : "An unexpected error occurred.";
  const digest =
    error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">
          Something went wrong
        </h2>
        <p className="text-sm text-muted-foreground">{message}</p>
        {digest && (
          <p className="font-mono text-xs text-muted-foreground">
            Ref: {digest}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button onClick={() => retry()}>
          <RotateCw /> Try again
        </Button>
        <Link
          href={homeHref}
          className={buttonVariants({ variant: "outline" })}
        >
          Go back
        </Link>
      </div>
    </div>
  );
}
