import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormSkeleton } from "@/components/auth/form-skeleton";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading
        title="Set a new password"
        description="Enter the code from your email and choose a new password."
      />
      <Suspense fallback={<FormSkeleton fields={4} />}>
        <ResetPasswordForm />
      </Suspense>
    </>
  );
}
