"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useTeamMutations } from "@/hooks";
import type { TeamRole } from "@/types";
import { addMemberSchema } from "@/validation";

export function AddMemberDialog({
  teamId,
  canAssignLead,
}: {
  teamId: string;
  canAssignLead: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { addMember } = useTeamMutations();

  const form = useAppForm({
    defaultValues: { email: "", role: "MEMBER" as TeamRole },
    validators: { onSubmit: addMemberSchema },
    onSubmit: async ({ value, formApi }) => {
      await addMember.mutateAsync({
        teamId,
        body: { email: value.email.trim().toLowerCase(), role: value.role },
      });
      formApi.reset();
      setOpen(false);
    },
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title="Add team member"
      description="The person needs an active account. Invite them to register first if they don't have one."
      trigger={
        <Button>
          <UserPlus /> Add member
        </Button>
      }
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit().catch(() => {});
        }}
      >
        <FieldGroup className="gap-5">
          <form.AppField name="email">
            {(f) => (
              <f.TextField
                label="Email"
                type="email"
                placeholder="teammate@company.com"
                autoFocus
              />
            )}
          </form.AppField>
          {canAssignLead && (
            <form.AppField name="role">
              {(f) => (
                <f.SelectField
                  label="Team role"
                  options={[
                    { label: "Member", value: "MEMBER" },
                    {
                      label: "Lead (can manage projects, sprints and members)",
                      value: "LEAD",
                    },
                  ]}
                />
              )}
            </form.AppField>
          )}
          <form.AppForm>
            <form.SubmitButton>Add member</form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
