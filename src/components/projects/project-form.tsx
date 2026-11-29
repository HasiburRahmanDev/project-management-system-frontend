"use client";

import { Plus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useProjectMutations, useTeams } from "@/hooks";
import type { Project } from "@/types";
import { projectFormSchema } from "@/validation";

/** Create (pick a team, or fixed `teamId`) or edit a project. */
export function ProjectFormDialog({
  project,
  teamId,
  trigger,
}: {
  project?: Project;
  teamId?: string;
  trigger?: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const { create, update } = useProjectMutations();
  const editing = !!project;
  const teams = useTeams();

  const form = useAppForm({
    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
      teamId: project?.teamId ?? teamId ?? "",
    },
    validators: { onSubmit: projectFormSchema(editing) },
    onSubmit: async ({ value, formApi }) => {
      const base = {
        name: value.name.trim(),
        description: value.description.trim() || undefined,
      };
      if (editing) await update.mutateAsync({ id: project.id, body: base });
      else await create.mutateAsync({ ...base, teamId: value.teamId });
      formApi.reset();
      setOpen(false);
    },
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title={editing ? "Edit project" : "New project"}
      description={
        editing
          ? undefined
          : "Only team leads (or the organization owner) can create projects for a team."
      }
      trigger={
        trigger ?? (
          <Button>
            <Plus /> New project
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
                label="Project name"
                placeholder="Website redesign"
                autoFocus
              />
            )}
          </form.AppField>
          <form.AppField name="description">
            {(f) => (
              <f.TextareaField label="Description" placeholder="Optional" />
            )}
          </form.AppField>
          {!editing && !teamId && (
            <form.AppField name="teamId">
              {(f) => (
                <f.SelectField
                  label="Team"
                  placeholder={
                    teams.isPending ? "Loading teams…" : "Choose a team"
                  }
                  options={(teams.data ?? []).map((t) => ({
                    label: t.name,
                    value: t.id,
                  }))}
                  description={
                    teams.data?.length === 0
                      ? "You're not on any team yet."
                      : undefined
                  }
                />
              )}
            </form.AppField>
          )}
          <form.AppForm>
            <form.SubmitButton>
              {editing ? "Save changes" : "Create project"}
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
