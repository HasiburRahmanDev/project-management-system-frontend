"use client";

import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RoleBadge } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useUploadProfileImage } from "@/hooks";
import { notify } from "@/lib/notify";
import { ROLE_LABELS } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { profileImageSchema } from "@/validation";

const ROLE_CAPABILITIES: Record<string, string[]> = {
  OWNER: [
    "Full access to every organization, team and project",
    "Admin console and all bookings",
    "Bypasses team membership checks",
  ],
  ADMIN: [
    "Full access to every organization, team and project",
    "Admin console and all bookings",
    "Bypasses team membership checks",
  ],
  MANAGER: [
    "Create organizations and own them",
    "Create teams and appoint team leads",
    "Everything a member can do",
  ],
  MEMBER: [
    "Work on tasks in teams you belong to",
    "Comment, upload files, move tasks",
    "Lead teams when promoted by an owner",
  ],
};

export function ProfileView() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const patchUser = useAuthStore((s) => s.patchUser);
  const upload = useUploadProfileImage();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const choose = (f?: File) => {
    if (!f) return;
    const check = profileImageSchema.safeParse(f);
    setFileError(check.success ? null : check.error.issues[0].message);
    setFile(check.success ? f : null);
  };

  const save = () => {
    if (!file) return;
    upload.mutate(file, {
      onSuccess: ({ result }) => {
        patchUser({ imageUrl: result.imageUrl }); // global store → header avatar updates instantly
        setFile(null);
        notify.success("Profile photo updated");
        router.refresh();
      },
      onError: (e) => notify.error("Upload failed", e),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your account details and what your role can do."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative w-fit">
                <UserAvatar
                  user={{ name: user.name, imageUrl: preview ?? user.imageUrl }}
                  className="size-20"
                />
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border bg-background shadow-sm hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  aria-label="Choose a new profile photo"
                >
                  <Camera className="size-4" />
                </button>
                <input
                  ref={input}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => choose(e.target.files?.[0])}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  JPG, PNG or WebP, up to 5 MB.
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => input.current?.click()}
                  >
                    Choose photo
                  </Button>
                  {file && (
                    <Button
                      size="sm"
                      onClick={save}
                      disabled={upload.isPending}
                    >
                      {upload.isPending && <Spinner />} Save photo
                    </Button>
                  )}
                </div>
                {fileError && <FieldError>{fileError}</FieldError>}
              </div>
            </div>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <Item label="Name" value={user.name} />
              <Item label="Email" value={user.email} />
              <Item
                label="Sign-in method"
                value={
                  user.authProvider === "GOOGLE" ? "Google" : "Email & password"
                }
              />
              <Item label="Member since" value={formatDate(user.createdAt)} />
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Role <RoleBadge role={user.role} />
            </CardTitle>
            <CardDescription>
              What a {ROLE_LABELS[user.role]} can do
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {ROLE_CAPABILITIES[user.role].map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="truncate font-medium">{value}</dd>
    </div>
  );
}
