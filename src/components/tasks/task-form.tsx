"use client";

import { Plus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useAppForm } from "@/components/forms/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useTaskMutations } from "@/hooks";
import { humanize, toDateInput } from "@/lib/utils";
import {
  PRIORITIES,
  type Sprint,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
  type TeamMember,
} from "@/types";
import { type TTaskForm, taskSchema, toTaskPayload } from "@/validation";

const statusOptions = TASK_STATUSES.map((s) => ({
  label: humanize(s),
  value: s,
}));
const priorityOptions = PRIORITIES.map((p) => ({
  label: humanize(p),
  value: p,
}));

export function TaskFormDialog({
  projectId,
  sprints,
  members,
  task,
  defaultStatus = "TODO",
  defaultSprintId = "",
  trigger,
}: {
  projectId: string;
  sprints: Sprint[];
  members: TeamMember[];
  task?: Task;
  defaultStatus?: TaskStatus;
  defaultSprintId?: string;
  trigger?: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const { create, update } = useTaskMutations(projectId);

  const defaultValues: TTaskForm = {
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? defaultStatus,
    priority: task?.priority ?? "MEDIUM",
    sprintId: task?.sprintId ?? defaultSprintId,
    assigneeId: task?.assigneeId ?? "",
    dueDate: toDateInput(task?.dueDate),
  };

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: taskSchema },
    onSubmit: async ({ value, formApi }) => {
      const payload = toTaskPayload(value);
      if (task) await update.mutateAsync({ id: task.id, body: payload });
      else await create.mutateAsync({ ...payload, projectId });
      formApi.reset();
      setOpen(false);
    },
  });

  return (
    <FormDialog
      wide
      open={open}
      onOpenChange={setOpen}
      title={task ? "Edit task" : "New task"}
      trigger={
        trigger ?? (
          <Button>
            <Plus /> New task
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
          <form.AppField name="title">
            {(f) => (
              <f.TextField
                label="Title"
                placeholder="What needs to be done?"
                autoFocus
              />
            )}
          </form.AppField>
          <form.AppField name="description">
            {(f) => (
              <f.TextareaField
                label="Description"
                placeholder="Add details (optional)"
                rows={4}
              />
            )}
          </form.AppField>
          <div className="grid gap-5 sm:grid-cols-2">
            <form.AppField name="status">
              {(f) => <f.SelectField label="Status" options={statusOptions} />}
            </form.AppField>
            <form.AppField name="priority">
              {(f) => (
                <f.SelectField label="Priority" options={priorityOptions} />
              )}
            </form.AppField>
            <form.AppField name="assigneeId">
              {(f) => (
                <f.SelectField
                  label="Assignee"
                  options={[
                    { label: "Unassigned", value: "" },
                    ...members.map((m) => ({
                      label: m.user.name,
                      value: m.userId,
                    })),
                  ]}
                  description="Must be a member of the project's team."
                />
              )}
            </form.AppField>
            <form.AppField name="sprintId">
              {(f) => (
                <f.SelectField
                  label="Sprint"
                  options={[
                    { label: "Backlog (no sprint)", value: "" },
                    ...sprints.map((s) => ({ label: s.name, value: s.id })),
                  ]}
                />
              )}
            </form.AppField>
            <form.AppField name="dueDate">
              {(f) => <f.TextField label="Due date" type="date" />}
            </form.AppField>
          </div>
          <form.AppForm>
            <form.SubmitButton>
              {task ? "Save task" : "Create task"}
            </form.SubmitButton>
          </form.AppForm>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
