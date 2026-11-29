"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppForm } from "@/components/forms/form";
import { FieldGroup } from "@/components/ui/field";
import { useForgotPassword, useResetPassword } from "@/hooks";
import { notify } from "@/lib/notify";
import { forgotPasswordSchema, resetPasswordSchema } from "@/validation";

export function ForgotPasswordForm() {
  const router = useRouter();
  const forgot = useForgotPassword();
  const form = useAppForm({
    defaultValues: { email: "" },
    validators: { onSubmit: forgotPasswordSchema },
    onSubmit: async ({ value }) => {
      try {
        await forgot.mutateAsync(value);
        notify.success(
          "Check your inbox",
          `We sent a 6-digit code to ${value.email}. It expires in 5 minutes.`,
        );
        router.push(`/reset-password?email=${encodeURIComponent(value.email)}`);
      } catch (error) {
        notify.error("Could not send code", error);
      }
    },
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup className="gap-5">
        <form.AppField name="email">
          {(f) => (
            <f.TextField label="Email" type="email" autoComplete="email" />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton className="w-full" size="lg">
            Send reset code
          </form.SubmitButton>
        </form.AppForm>
        <BackToLogin />
      </FieldGroup>
    </form>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const reset = useResetPassword();
  const form = useAppForm({
    defaultValues: {
      email: useSearchParams().get("email") ?? "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
    validators: { onSubmit: resetPasswordSchema },
    onSubmit: async ({ value: { confirmPassword: _, ...payload } }) => {
      try {
        await reset.mutateAsync(payload);
        notify.success("Password changed", "Sign in with your new password.");
        router.replace("/login");
      } catch (error) {
        notify.error("Could not reset password", error);
      }
    },
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup className="gap-5">
        <form.AppField name="email">
          {(f) => (
            <f.TextField label="Email" type="email" autoComplete="email" />
          )}
        </form.AppField>
        <form.AppField name="otp">
          {(f) => (
            <f.TextField
              label="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className="tracking-[0.4em]"
            />
          )}
        </form.AppField>
        <form.AppField name="newPassword">
          {(f) => (
            <f.PasswordField label="New password" autoComplete="new-password" />
          )}
        </form.AppField>
        <form.AppField name="confirmPassword">
          {(f) => (
            <f.PasswordField
              label="Confirm new password"
              autoComplete="new-password"
            />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton className="w-full" size="lg">
            Reset password
          </form.SubmitButton>
        </form.AppForm>
        <BackToLogin />
      </FieldGroup>
    </form>
  );
}

function BackToLogin() {
  return (
    <p className="text-center text-sm text-muted-foreground">
      <Link
        href="/login"
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        Back to sign in
      </Link>
    </p>
  );
}
