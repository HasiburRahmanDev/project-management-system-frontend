"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Briefcase,
  ShieldCheck,
  UserRound,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { type DemoRole, demoLogin } from "@/actions/auth.actions";
import { Spinner } from "@/components/ui/spinner";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";

const DEMO_ROLES: {
  role: DemoRole;
  label: string;
  blurb: string;
  icon: typeof ShieldCheck;
  /** icon chip, hover ring and glow colors per role */
  chip: string;
  hover: string;
}[] = [
  {
    role: "ADMIN",
    label: "Admin",
    blurb: "Full platform access & admin console",
    icon: ShieldCheck,
    chip: "from-violet-500 to-fuchsia-500 shadow-violet-500/30",
    hover:
      "hover:border-violet-400/60 hover:shadow-violet-500/15 focus-visible:ring-violet-500/40",
  },
  {
    role: "MANAGER",
    label: "Manager",
    blurb: "Creates orgs, leads teams & sprints",
    icon: Briefcase,
    chip: "from-sky-500 to-cyan-400 shadow-sky-500/30",
    hover:
      "hover:border-sky-400/60 hover:shadow-sky-500/15 focus-visible:ring-sky-500/40",
  },
  {
    role: "MEMBER",
    label: "Member",
    blurb: "Works on tasks, comments & files",
    icon: UserRound,
    chip: "from-emerald-500 to-teal-400 shadow-emerald-500/30",
    hover:
      "hover:border-emerald-400/60 hover:shadow-emerald-500/15 focus-visible:ring-emerald-500/40",
  },
];

export function DemoLogin({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pendingRole, setPendingRole] = useState<DemoRole | null>(null);
  const [isPending, startTransition] = useTransition();

  const signIn = (role: DemoRole) => {
    setPendingRole(role);
    startTransition(async () => {
      const result = await demoLogin(role);
      if (!result.ok) {
        notify.error("Demo login failed", new Error(result.error));
        setPendingRole(null);
        return;
      }
      queryClient.clear();
      notify.success(`Signed in as demo ${role.toLowerCase()}`);
      router.replace(redirectTo);
      router.refresh();
    });
  };

  return (
    <section aria-labelledby="demo-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="demo-heading" className="text-sm font-medium">
          One-click demo login
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
          <Zap className="size-3" aria-hidden /> No password needed
        </span>
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-3">
        {DEMO_ROLES.map(({ role, label, blurb, icon: Icon, chip, hover }) => {
          const busy = isPending && pendingRole === role;
          return (
            <li key={role}>
              <button
                type="button"
                onClick={() => signIn(role)}
                disabled={isPending}
                aria-busy={busy}
                className={cn(
                  "group relative flex h-full w-full items-center gap-3 overflow-hidden rounded-3xl border bg-background/60 p-3 text-left transition-all duration-200",
                  "sm:flex-col sm:items-start sm:gap-3 sm:p-3.5",
                  "hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-[3px] focus-visible:outline-none",
                  "disabled:pointer-events-none disabled:opacity-60",
                  hover,
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-transform group-hover:scale-110",
                    chip,
                  )}
                >
                  {busy ? (
                    <Spinner className="text-white" />
                  ) : (
                    <Icon className="size-5" aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-semibold">
                    {label}
                    <ArrowRight
                      className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden
                    />
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                    {blurb}
                  </span>
                </span>
                <span className="sr-only">Sign in as demo {label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
