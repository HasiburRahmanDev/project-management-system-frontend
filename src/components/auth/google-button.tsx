"use client";

import { type CredentialResponse, GoogleLogin } from "@react-oauth/google";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useGoogleLogin } from "@/hooks";
import { notify } from "@/lib/notify";

export function GoogleButton({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate } = useGoogleLogin();

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

  const onSuccess = ({ credential }: CredentialResponse) => {
    if (!credential) {
      notify.error(
        "Google sign-in failed",
        new Error("No credential received from Google."),
      );
      return;
    }
    // Backend expects `{ tokenId }` (GoogleLoginZodSchema)
    mutate(credential, {
      onSuccess: () => {
        queryClient.clear();
        notify.success("Signed in with Google");
        router.replace(redirectTo);
        router.refresh();
      },
      onError: (e) => notify.error("Google sign-in failed", e),
    });
  };

  return (
    <div className="flex justify-center overflow-hidden">
      <GoogleLogin
        onSuccess={onSuccess}
        onError={() => notify.error("Google sign-in failed")}
        shape="pill"
      />
    </div>
  );
}
