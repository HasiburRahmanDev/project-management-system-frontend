import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormSkeleton } from "@/components/auth/form-skeleton";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <AuthHeading
        title="Welcome back"
        description="Pick a demo role to explore instantly, or sign in with your account."
      />
      {/* LoginForm reads ?redirect=, which is request data, so it streams behind a boundary */}
      <Suspense fallback={<FormSkeleton fields={3} />}>
        <LoginForm />
      </Suspense>
    </>
  );
}
