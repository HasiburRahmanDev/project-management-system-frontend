import { Building2, CircleDollarSign, FolderKanban, Undo2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  requireRole,
  serverGet,
  serverGetPaginated,
} from "@/lib/server/session";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Booking, Organization, Project } from "@/types";

export const metadata: Metadata = { title: "Admin console" };

// Server Component, double-guarded: proxy.ts redirects non-admins before
// rendering, and requireRole() re-checks against the backend-verified user.
// The backend returns platform-wide data here only because the caller is
// OWNER/ADMIN (isPlatformAdmin bypass in organization/booking services).
export default async function AdminPage() {
  await requireRole(["OWNER", "ADMIN"]);

  const [organizations, bookings, projects] = await Promise.all([
    serverGet<Organization[]>("/organizations"),
    serverGet<Booking[]>("/booking/my-bookings"),
    serverGetPaginated<Project>("/projects?limit=1"),
  ]);

  const sum = (
    list: Booking[],
    pick: (b: Booking) => string | null | undefined,
  ) => list.reduce((total, b) => total + Number(pick(b) ?? 0), 0);
  const paid = bookings.filter((b) => b.payment?.status === "PAID");
  const refunded = bookings.filter((b) => b.payment?.status === "REFUNDED");
  const revenue = sum(paid, (b) => b.payment?.amount);
  const refundTotal = sum(
    refunded,
    (b) => b.payment?.refundAmount ?? b.payment?.amount,
  );

  const stats = [
    {
      label: "Organizations",
      value: organizations.length.toString(),
      icon: Building2,
    },
    {
      label: "Projects",
      value: projects.meta.total.toString(),
      icon: FolderKanban,
    },
    {
      label: "Revenue (paid)",
      value: formatCurrency(revenue),
      icon: CircleDollarSign,
      hint: `${paid.length} paid bookings`,
    },
    {
      label: "Refunded",
      value: formatCurrency(refundTotal),
      icon: Undo2,
      hint: `${refunded.length} refunds`,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin console"
        description="Platform-wide view of organizations, bookings and payments."
      />

      <section
        aria-label="Platform totals"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map(({ label, value, icon: Icon, hint }) => (
          <Card key={label} size="sm">
            <CardContent className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
                  {value}
                </p>
                {hint && (
                  <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                )}
              </div>
              <Icon className="size-5 text-primary" aria-hidden />
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>All organizations</CardTitle>
            <CardDescription>
              {organizations.length} on the platform
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="text-right">Teams</TableHead>
                  <TableHead className="text-right">Projects</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/organizations/${o.id}`}
                        className="font-medium hover:underline"
                      >
                        {o.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {o.owner?.name}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {o._count?.teams ?? 0}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {o._count?.projects ?? 0}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent bookings</CardTitle>
            <CardDescription>Latest 10 across all users</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Booking</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.slice(0, 10).map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(b.createdAt)}
                    </TableCell>
                    <TableCell>
                      <BookingStatusBadge status={b.status} />
                    </TableCell>
                    <TableCell>
                      {b.payment ? (
                        <PaymentStatusBadge status={b.payment.status} />
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {b.payment ? formatCurrency(b.payment.amount) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
