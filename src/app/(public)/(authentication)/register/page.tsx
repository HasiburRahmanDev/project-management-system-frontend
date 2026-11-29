import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <AuthHeading
        title="Create your account"
        description="Start organizing projects with your team in minutes."
      />
      <RegisterForm />
    </>
  );
}
