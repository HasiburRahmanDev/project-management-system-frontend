"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppForm } from "@/components/forms/form";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { useLogin } from "@/hooks";
import { notify } from "@/lib/notify";
import { safeRedirect } from "@/lib/safe-redirect";
import { loginSchema } from "@/validation";
import { DemoLogin } from "./demo-login";
import { GoogleButton } from "./google-button";

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const redirectTo = safeRedirect(useSearchParams().get("redirect"));
  const login = useLogin();

  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: loginSchema, onBlur: loginSchema },
    onSubmit: async ({ value }) => {
      try {
        await login.mutateAsync(value);
        queryClient.clear();
        notify.success("Welcome back!");
        router.replace(redirectTo);
        router.refresh();
      } catch (error) {
        notify.error("Login failed", error);
      }
    },
  });

  return (
    <div className="space-y-7">
      <DemoLogin redirectTo={redirectTo} />

      <FieldSeparator className="my-1 [&_[data-slot=field-separator-content]]:bg-transparent [&_[data-slot=field-separator-content]]:backdrop-blur">
        or sign in with email
      </FieldSeparator>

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
              <f.TextField
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
              />
            )}
          </form.AppField>
          <form.AppField name="password">
            {(f) => <f.PasswordField label="Password" />}
          </form.AppField>
          <div className="-mt-2 flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <form.AppForm>
            <form.SubmitButton className="w-full" size="lg">
              Sign in
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>

      <GoogleButton redirectTo={redirectTo} />

      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link
          href="/register"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
