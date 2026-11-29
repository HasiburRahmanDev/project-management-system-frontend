"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppForm } from "@/components/forms/form";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { useRegister } from "@/hooks";
import { notify } from "@/lib/notify";
import { registerSchema } from "@/validation";
import { GoogleButton } from "./google-button";

export function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const register = useRegister();

  const form = useAppForm({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    validators: { onSubmit: registerSchema, onBlur: registerSchema },
    onSubmit: async ({ value: { confirmPassword: _, ...payload } }) => {
      try {
        // Backend sets the session cookies on successful registration.
        await register.mutateAsync(payload);
        queryClient.clear();
        notify.success("Account created", "Welcome aboard!");
        router.replace("/dashboard");
        router.refresh();
      } catch (error) {
        notify.error("Registration failed", error);
      }
    },
  });

  return (
    <div className="space-y-6">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup className="gap-5">
          <form.AppField name="name">
            {(f) => <f.TextField label="Full name" autoComplete="name" />}
          </form.AppField>
          <form.AppField name="email">
            {(f) => (
              <f.TextField label="Email" type="email" autoComplete="email" />
            )}
          </form.AppField>
          <form.AppField name="password">
            {(f) => (
              <f.PasswordField label="Password" autoComplete="new-password" />
            )}
          </form.AppField>
          <form.AppField name="confirmPassword">
            {(f) => (
              <f.PasswordField
                label="Confirm password"
                autoComplete="new-password"
              />
            )}
          </form.AppField>
          <form.AppForm>
            <form.SubmitButton className="w-full" size="lg">
              Create account
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
      <FieldSeparator>or</FieldSeparator>
      <GoogleButton redirectTo="/dashboard" />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
