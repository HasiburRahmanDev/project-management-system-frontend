import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { peekSession } from "@/lib/server/session";
import { MarketingNav } from "./marketing-nav";

// Server Component: the chrome is static (prerendered); only the auth buttons
// read the cookie, so they stream in behind their own Suspense boundary.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <MarketingNav />
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Suspense fallback={<Skeleton className="h-9 w-28 rounded-4xl" />}>
            <AuthActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AuthActions() {
  const session = await peekSession();
  if (session) {
    return (
      <Link href="/dashboard" className={buttonVariants()}>
        Open dashboard
      </Link>
    );
  }
  return (
    <>
      <Link
        href="/login"
        className={buttonVariants({
          variant: "ghost",
          className: "hidden sm:inline-flex",
        })}
      >
        Sign in
      </Link>
      <Link href="/login" className={buttonVariants()}>
        Try the demo
      </Link>
    </>
  );
}
