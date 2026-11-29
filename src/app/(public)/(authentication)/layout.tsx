import { CheckCircle2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

// Static shell for every auth page: prerendered, no session read, no images.
// The right-hand product preview is pure CSS, so it costs nothing to load.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate min-h-svh overflow-hidden bg-background">
      <Backdrop />

      <div className="mx-auto grid min-h-svh max-w-7xl lg:grid-cols-2 lg:gap-12 lg:px-8">
        {/* Form column */}
        <div className="flex flex-col px-4 py-6 sm:px-8 lg:px-0 lg:py-10">
          <div className="flex items-center justify-between">
            <Logo />
            <ThemeToggle />
          </div>
          <main
            id="main"
            className="flex flex-1 items-center justify-center py-8"
          >
            <div className="w-full min-w-0 max-w-md rounded-4xl border bg-card/80 p-6 shadow-2xl shadow-primary/10 ring-1 ring-foreground/5 backdrop-blur-xl sm:p-8">
              {children}
            </div>
          </main>
          <p className="text-center text-xs text-muted-foreground lg:text-left">
            Protected by httpOnly sessions · Payments secured by bKash
          </p>
        </div>

        {/* Brand / product preview column */}
        <aside aria-hidden className="relative hidden items-center lg:flex">
          <BrandPanel />
        </aside>
      </div>
    </div>
  );
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* soft color blobs */}
      <div className="absolute -top-40 -left-32 size-[28rem] rounded-full bg-primary/25 blur-3xl animate-blob" />
      <div className="absolute top-1/3 -right-40 size-[32rem] rounded-full bg-violet-500/20 blur-3xl animate-blob [animation-delay:-6s]" />
      <div className="absolute -bottom-48 left-1/3 size-[26rem] rounded-full bg-emerald-400/20 blur-3xl animate-blob [animation-delay:-12s]" />
      {/* dotted grid, faded toward the edges */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-foreground)_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.07] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
    </div>
  );
}

function BrandPanel() {
  return (
    <div className="relative w-full overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary via-sky-600 to-violet-600 p-10 text-white shadow-2xl shadow-primary/30 xl:p-12">
      {/* inner glow + grid texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.07]" />
      <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/20 blur-3xl" />

      <div className="relative space-y-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-white/25 backdrop-blur">
          <Sparkles className="size-3.5" /> Sprints · Kanban · Teams
        </span>

        <div className="space-y-3">
          <h2 className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance xl:text-5xl">
            Plan sprints.
            <br />
            Ship work.
            <br />
            <span className="bg-gradient-to-r from-amber-200 via-white to-emerald-200 bg-clip-text text-transparent">
              Stay in sync.
            </span>
          </h2>
          <p className="max-w-sm text-white/80">
            Organizations, teams, boards and billing in one workspace, with
            permissions that match how your team works.
          </p>
        </div>

        <BoardPreview />

        <ul className="grid grid-cols-3 gap-3 pt-6 text-sm">
          {[
            { icon: Zap, label: "Instant demo roles" },
            { icon: ShieldCheck, label: "Role-based access" },
            { icon: CheckCircle2, label: "bKash payments" },
          ].map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2 ring-1 ring-white/15"
            >
              <Icon className="size-4 shrink-0" />
              <span className="leading-tight">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const columns = [
  {
    title: "To do",
    dot: "bg-white/60",
    cards: [
      {
        title: "Design onboarding flow",
        tag: "High",
        tagTone: "bg-amber-300/90 text-amber-950",
        avatar: "AK",
      },
      {
        title: "Write API docs",
        tag: "Low",
        tagTone: "bg-white/80 text-slate-800",
        avatar: "RS",
      },
    ],
  },
  {
    title: "In progress",
    dot: "bg-sky-300",
    cards: [
      {
        title: "Sprint 4 planning",
        tag: "Medium",
        tagTone: "bg-sky-200 text-sky-950",
        avatar: "HR",
        progress: 64,
      },
    ],
  },
  {
    title: "Done",
    dot: "bg-emerald-300",
    cards: [
      {
        title: "bKash checkout",
        tag: "Done",
        tagTone: "bg-emerald-200 text-emerald-950",
        avatar: "MN",
      },
      {
        title: "Team permissions",
        tag: "Done",
        tagTone: "bg-emerald-200 text-emerald-950",
        avatar: "TA",
      },
    ],
  },
];

function BoardPreview() {
  return (
    <div className="relative">
      <div className="grid grid-cols-3 gap-3 rounded-3xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur-md">
        {columns.map((col) => (
          <div key={col.title} className="space-y-2">
            <p className="flex items-center gap-1.5 px-1 text-[11px] font-medium text-white/85">
              <span className={cn("size-1.5 rounded-full", col.dot)} />{" "}
              {col.title}
            </p>
            {col.cards.map((card) => (
              <div
                key={card.title}
                className="space-y-2 rounded-2xl bg-white p-2.5 text-slate-900 shadow-lg shadow-black/10"
              >
                <p className="text-[11px] leading-snug font-medium">
                  {card.title}
                </p>
                {"progress" in card && (
                  <div className="h-1 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-sky-500"
                      style={{ width: `${card.progress}%` }}
                    />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
                      card.tagTone,
                    )}
                  >
                    {card.tag}
                  </span>
                  <span className="flex size-5 items-center justify-center rounded-full bg-gradient-to-br from-primary to-violet-500 text-[8px] font-bold text-white">
                    {card.avatar}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* floating notification */}
      <div className="absolute -right-6 -bottom-12 flex animate-float items-center gap-2 rounded-2xl bg-white px-3 py-2 text-slate-900 shadow-xl">
        <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="size-4" />
        </span>
        <span className="text-xs">
          <span className="block font-semibold">Payment confirmed</span>
          <span className="text-slate-500">৳1,200 · bKash</span>
        </span>
      </div>
    </div>
  );
}
