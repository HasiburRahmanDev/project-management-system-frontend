"use client";

import {
  CheckCircle2,
  CreditCard,
  Info,
  Receipt,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { ListSkeleton } from "@/components/dashboard/dashboard-skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/badges";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, QueryError } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBookingMutations, useBookings } from "@/hooks";
import { BOOKING_PRICE } from "@/lib/constants";
import { isPlatformAdmin } from "@/lib/permissions";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { useCurrentUser } from "@/store/auth.store";
import type { Booking } from "@/types";

// bKash flow (backend booking.service.ts):
//  1. POST /booking/project-booking → { bookingId, paymentUrl }
//  2. Browser goes to bKash's hosted checkout (paymentUrl)
//  3. bKash calls the backend callback, which executes the payment and
//     redirects here with ?status=success|failure|cancel
const RESULT = {
  success: {
    icon: CheckCircle2,
    tone: "border-emerald-500/30 bg-emerald-500/10",
    title: "Payment successful",
    body: "Your booking is confirmed. A receipt is listed below.",
  },
  failure: {
    icon: XCircle,
    tone: "border-destructive/30 bg-destructive/10",
    title: "Payment failed",
    body: "bKash couldn't complete the payment. You can retry from the pending booking.",
  },
  cancel: {
    icon: Info,
    tone: "border-amber-500/30 bg-amber-500/10",
    title: "Payment cancelled",
    body: "You cancelled at bKash. The booking stays pending until you pay or cancel it.",
  },
} as const;

export function BookingsView() {
  const user = useCurrentUser();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = params.get("status") as keyof typeof RESULT | null;
  const result = status && RESULT[status];

  const { data, isPending, error, refetch } = useBookings();
  const { checkout, pay, cancel } = useBookingMutations();
  const redirecting =
    checkout.isPending || checkout.isSuccess || pay.isPending || pay.isSuccess;

  // Payment state changed server-side during the bKash round-trip.
  useEffect(() => {
    if (status) refetch();
  }, [status, refetch]);

  const admin = isPlatformAdmin(user);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings & billing"
        description={
          admin
            ? "As a platform admin you see every booking on the platform."
            : "Book a project slot and manage your payments."
        }
      />

      {result && (
        <div
          aria-live="polite"
          className={cn(
            "flex items-start gap-3 rounded-3xl border p-4",
            result.tone,
          )}
        >
          <result.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="flex-1">
            <p className="font-medium">{result.title}</p>
            <p className="text-sm text-muted-foreground">{result.body}</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => router.replace(pathname)}
          >
            Dismiss
          </Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardDescription>Project booking</CardDescription>
            <CardTitle className="font-heading text-4xl font-semibold">
              {formatCurrency(BOOKING_PRICE)}
            </CardTitle>
            <CardDescription>One-time payment · BDT</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <ShieldCheck className="size-4 text-primary" aria-hidden />{" "}
                Secure checkout on bKash
              </li>
              <li className="flex gap-2">
                <Receipt className="size-4 text-primary" aria-hidden />{" "}
                Transaction ID saved to your history
              </li>
              <li className="flex gap-2">
                <CreditCard className="size-4 text-primary" aria-hidden />{" "}
                Cancel anytime for a full refund
              </li>
            </ul>
            <Button
              size="lg"
              className="w-full bg-[#e2136e] text-white hover:bg-[#c81060]"
              disabled={redirecting}
              onClick={() => checkout.mutate()}
            >
              {redirecting ? (
                <>
                  <Spinner /> Redirecting to bKash…
                </>
              ) : (
                "Book & pay with bKash"
              )}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              You&apos;ll be redirected to bKash to approve the payment.
            </p>
          </CardContent>
        </Card>

        <section aria-labelledby="history" className="space-y-3 lg:col-span-2">
          <h2 id="history" className="font-medium">
            Booking history
          </h2>
          {isPending ? (
            <ListSkeleton rows={3} />
          ) : error ? (
            <QueryError error={error} onRetry={refetch} />
          ) : !data.length ? (
            <EmptyState
              icon={Receipt}
              title="No bookings yet"
              description="Your bookings and payment receipts will appear here."
            />
          ) : (
            <div className="overflow-x-auto rounded-3xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Booking</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Transaction
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((b) => (
                    <BookingRow
                      key={b.id}
                      booking={b}
                      onPay={() => pay.mutate(b.id)}
                      onCancel={() => cancel.mutateAsync(b.id)}
                      paying={pay.isPending && pay.variables === b.id}
                      disabled={redirecting}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function BookingRow({
  booking,
  onPay,
  onCancel,
  paying,
  disabled,
}: {
  booking: Booking;
  onPay: () => void;
  onCancel: () => Promise<unknown>;
  paying: boolean;
  disabled: boolean;
}) {
  const payment = booking.payment;
  const paid = payment?.status === "PAID";
  // Mirrors booking.service: only PENDING & unpaid bookings can be paid;
  // anything not cancelled/in progress/completed can be cancelled.
  const canPay = booking.status === "PENDING" && !paid;
  const canCancel = !["CANCELLED", "IN_PROGRESS", "COMPLETED"].includes(
    booking.status,
  );

  return (
    <TableRow>
      <TableCell className="whitespace-nowrap">
        {formatDate(booking.createdAt)}
        <span className="block font-mono text-[11px] text-muted-foreground">
          #{booking.id.slice(0, 8)}
        </span>
      </TableCell>
      <TableCell>
        <BookingStatusBadge status={booking.status} />
      </TableCell>
      <TableCell>
        {payment ? (
          <span className="flex flex-col items-start gap-1">
            <PaymentStatusBadge status={payment.status} />
            <span className="text-xs text-muted-foreground">
              {formatCurrency(payment.amount, payment.currency)}
            </span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell className="hidden font-mono text-xs md:table-cell">
        {payment?.bkashTrxId ?? "—"}
        {payment?.refundTrxId && (
          <span className="block text-muted-foreground">
            Refund: {payment.refundTrxId}
          </span>
        )}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          {canPay && (
            <Button size="sm" onClick={onPay} disabled={disabled}>
              {paying && <Spinner />} Pay now
            </Button>
          )}
          {canCancel && (
            <ConfirmDialog
              title="Cancel this booking?"
              description={
                paid
                  ? `The ${formatCurrency(payment.amount)} payment will be refunded to your bKash account.`
                  : "The booking will be cancelled. Nothing has been charged."
              }
              confirmLabel={paid ? "Cancel & refund" : "Cancel booking"}
              onConfirm={onCancel}
              trigger={
                <Button size="sm" variant="ghost" disabled={disabled}>
                  Cancel
                </Button>
              }
            />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
