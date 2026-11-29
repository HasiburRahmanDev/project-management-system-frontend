import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS } from "@/lib/permissions";
import { cn, humanize } from "@/lib/utils";
import type {
  BookingStatus,
  PaymentStatus,
  Priority,
  Role,
  TaskStatus,
} from "@/types";

// Semantic colors pair a tinted background with readable text in both themes.
const tone = {
  gray: "bg-muted text-muted-foreground",
  blue: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  amber: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  violet: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  green: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  red: "bg-red-500/12 text-red-700 dark:text-red-300",
};

export const STATUS_TONE: Record<TaskStatus, keyof typeof tone> = {
  TODO: "gray",
  IN_PROGRESS: "blue",
  REVIEW: "violet",
  DONE: "green",
};

const PRIORITY_TONE: Record<Priority, keyof typeof tone> = {
  LOW: "gray",
  MEDIUM: "blue",
  HIGH: "amber",
  CRITICAL: "red",
};

const ROLE_TONE: Record<Role, keyof typeof tone> = {
  OWNER: "red",
  ADMIN: "violet",
  MANAGER: "blue",
  MEMBER: "gray",
};

const BOOKING_TONE: Record<BookingStatus, keyof typeof tone> = {
  PENDING: "amber",
  CONFIRMED: "green",
  IN_PROGRESS: "blue",
  COMPLETED: "green",
  CANCELLED: "gray",
};

const PAYMENT_TONE: Record<PaymentStatus, keyof typeof tone> = {
  UNPAID: "amber",
  PAID: "green",
  FAILED: "red",
  CANCELLED: "gray",
  REFUNDED: "violet",
};

function Tone({
  t,
  children,
  className,
}: {
  t: keyof typeof tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Badge className={cn("border-transparent", tone[t], className)}>
      {children}
    </Badge>
  );
}

export const TaskStatusBadge = ({ status }: { status: TaskStatus }) => (
  <Tone t={STATUS_TONE[status]}>{humanize(status)}</Tone>
);
export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <Tone t={PRIORITY_TONE[priority]}>{humanize(priority)}</Tone>
);
export const RoleBadge = ({ role }: { role: Role }) => (
  <Tone t={ROLE_TONE[role]}>{ROLE_LABELS[role]}</Tone>
);
export const BookingStatusBadge = ({ status }: { status: BookingStatus }) => (
  <Tone t={BOOKING_TONE[status]}>{humanize(status)}</Tone>
);
export const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => (
  <Tone t={PAYMENT_TONE[status]}>{humanize(status)}</Tone>
);
