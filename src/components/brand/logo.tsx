import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const APP_NAME = "Projectly";

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 font-heading font-semibold tracking-tight",
        className,
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <LayoutGrid className="size-4" aria-hidden />
      </span>
      <span className="text-lg">{APP_NAME}</span>
    </Link>
  );
}
