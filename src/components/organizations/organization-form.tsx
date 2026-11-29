"use client";

import { Plus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useOrganizationMutations } from "@/hooks";
import type { Organization } from "@/types";
import { organizationSchema } from "@/validation";

export function OrganizationFormDialog({
  organization,
  trigger,
}: {
  organization?: Organization;
  trigger?: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const { create, update } = useOrganizationMutations();
  const editing = !!organization;

  const form = useAppForm({
    defaultValues: {
      name: organization?.name ?? "",
      description: organization?.description ?? "",
    },
    validators: { onSubmit: organizationSchema },
    onSubmit: async ({ value, formApi }) => {
      const body = {
        name: value.name.trim(),
        description: value.description.trim() || undefined,
      };
      if (editing) await update.mutateAsync({ id: organization.id, body });
      else await create.mutateAsync(body);
      formApi.reset();
      setOpen(false);
    },
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title={editing ? "Edit organization" : "New organization"}
      description={
        editing
          ? undefined
          : "You'll be the owner and can add teams right after."
      }
      trigger={
        trigger ?? (
          <Button>
            <Plus /> New organization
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
              <f.TextField label="Name" placeholder="Acme Inc." autoFocus />
            )}
          </form.AppField>
          <form.AppField name="description">
            {(f) => (
              <f.TextareaField
                label="Description"
                placeholder="What does this organization do? (optional)"
              />
            )}
          </form.AppField>
          <form.AppForm>
            <form.SubmitButton>
              {editing ? "Save changes" : "Create organization"}
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
