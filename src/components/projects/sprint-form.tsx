"use client";

import { Plus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useSprintMutations } from "@/hooks";
import { toDateInput } from "@/lib/utils";
import type { Sprint } from "@/types";
import { sprintSchema, toSprintPayload } from "@/validation";

export function SprintFormDialog({
  projectId,
  sprint,
  trigger,
}: {
  projectId: string;
  sprint?: Sprint;
  trigger?: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const { create, update } = useSprintMutations(projectId);

  const form = useAppForm({
    defaultValues: {
      name: sprint?.name ?? "",
      goal: sprint?.goal ?? "",
      startDate: toDateInput(sprint?.startDate),
      endDate: toDateInput(sprint?.endDate),
    },
    validators: { onSubmit: sprintSchema, onChange: sprintSchema },
    onSubmit: async ({ value, formApi }) => {
      const body = toSprintPayload(value);
      if (sprint) await update.mutateAsync({ id: sprint.id, body });
      else await create.mutateAsync(body);
      formApi.reset();
      setOpen(false);
    },
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title={sprint ? "Edit sprint" : "New sprint"}
      trigger={
        trigger ?? (
          <Button variant="outline">
            <Plus /> New sprint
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
                label="Sprint name"
                placeholder="Sprint 1"
                autoFocus
              />
            )}
          </form.AppField>
          <form.AppField name="goal">
            {(f) => (
              <f.TextareaField
                label="Goal"
                placeholder="What should this sprint achieve? (optional)"
              />
            )}
          </form.AppField>
          <div className="grid gap-5 sm:grid-cols-2">
            <form.AppField name="startDate">
              {(f) => <f.TextField label="Start date" type="date" />}
            </form.AppField>
            <form.AppField name="endDate">
              {(f) => <f.TextField label="End date" type="date" />}
            </form.AppField>
          </div>
          <form.AppForm>
            <form.SubmitButton>
              {sprint ? "Save sprint" : "Create sprint"}
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
