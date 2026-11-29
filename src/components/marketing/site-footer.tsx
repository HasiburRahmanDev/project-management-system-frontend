import Link from "next/link";
import { APP_NAME, Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Project management for teams that ship.
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="flex gap-6 text-sm text-muted-foreground"
        >
          <Link href="/about-us" className="hover:text-foreground">
            About
          </Link>
          <Link href="/#pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Sign in
          </Link>
        </nav>
      </div>
      <p className="border-t py-4 text-center text-xs text-muted-foreground">
        © {APP_NAME}. All rights reserved.
      </p>
    </footer>
  );
}
