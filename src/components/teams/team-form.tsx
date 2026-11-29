"use client";

import { Plus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useTeamMutations } from "@/hooks";
import { teamSchema } from "@/validation";

export function TeamFormDialog({
  organizationId,
  team,
  trigger,
}: {
  organizationId?: string;
  team?: { id: string; name: string };
  trigger?: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const { create, update } = useTeamMutations();

  const form = useAppForm({
    defaultValues: { name: team?.name ?? "" },
    validators: { onSubmit: teamSchema },
    onSubmit: async ({ value, formApi }) => {
      if (team)
        await update.mutateAsync({ id: team.id, name: value.name.trim() });
      else if (organizationId)
        await create.mutateAsync({ name: value.name.trim(), organizationId });
      formApi.reset();
      setOpen(false);
    },
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title={team ? "Rename team" : "New team"}
      trigger={
        trigger ?? (
          <Button>
            <Plus /> New team
          </Button>
        )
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
          <form.AppField name="name">
            {(f) => (
              <f.TextField
                label="Team name"
                placeholder="Platform team"
                autoFocus
              />
            )}
          </form.AppField>
          <form.AppForm>
            <form.SubmitButton>
              {team ? "Save" : "Create team"}
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
