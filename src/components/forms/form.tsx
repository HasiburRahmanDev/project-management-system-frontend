"use client";

import {
  createFormHook,
  createFormHookContexts,
  useStore,
} from "@tanstack/react-form";
import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

// Reusable, typed TanStack Form building blocks. Every form in the app uses
// `useAppForm` with a Zod schema as its validator, and these field components
// handle labels, aria-invalid, and error messages consistently.

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts();

function useFieldState() {
  const field = useFieldContext<string>();
  const { isTouched, isValid, errors } = field.state.meta;
  const invalid = isTouched && !isValid;
  return { field, invalid, errors };
}

type BaseProps = { label: string; description?: ReactNode };

function TextField({
  label,
  description,
  ...inputProps
}: BaseProps &
  Omit<ComponentProps<typeof Input>, "value" | "onChange" | "name">) {
  const { field, invalid, errors } = useFieldState();
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Input
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={invalid}
        {...inputProps}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && <FieldError errors={errors} />}
    </Field>
  );
}

function PasswordField({
  label,
  autoComplete = "current-password",
}: BaseProps & { autoComplete?: string }) {
  const { field, invalid, errors } = useFieldState();
  const [visible, setVisible] = useState(false);
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={field.name}
          name={field.name}
          type={visible ? "text" : "password"}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          aria-invalid={invalid}
          autoComplete={autoComplete}
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {invalid && <FieldError errors={errors} />}
    </Field>
  );
}

function TextareaField({
  label,
  description,
  ...props
}: BaseProps &
  Omit<ComponentProps<typeof Textarea>, "value" | "onChange" | "name">) {
  const { field, invalid, errors } = useFieldState();
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Textarea
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={invalid}
        {...props}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && <FieldError errors={errors} />}
    </Field>
  );
}

export type Option = { label: string; value: string };
const NONE = "__none__";

function SelectField({
  label,
  options,
  placeholder = "Select…",
  description,
}: BaseProps & { options: Option[]; placeholder?: string }) {
  const { field, invalid, errors } = useFieldState();
  // Base UI treats "" as "no selection", so empty-value options ("None",
  // "Backlog", "Unassigned") use a sentinel that maps back to "".
  const items = options.map((o) => ({ ...o, value: o.value || NONE }));
  const hasEmptyOption = options.some((o) => o.value === "");
  const value = field.state.value || (hasEmptyOption ? NONE : null);
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => {
          const v = (next as string | null) ?? "";
          field.handleChange(v === NONE ? "" : v);
          field.handleBlur();
        }}
      >
        <SelectTrigger
          id={field.name}
          className="w-full"
          aria-invalid={invalid}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && <FieldError errors={errors} />}
    </Field>
  );
}

function SubmitButton({
  children,
  className,
  pending,
  ...props
}: ComponentProps<typeof Button> & { pending?: boolean }) {
  const form = useFormContext();
  const isSubmitting = useStore(form.store, (s) => s.isSubmitting);
  const busy = pending || isSubmitting;
  return (
    <Button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className={className}
      {...props}
    >
      {busy && <Spinner />}
      {children}
    </Button>
  );
}

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, PasswordField, TextareaField, SelectField },
  formComponents: { SubmitButton },
});
