import type { ComponentChildren, JSX } from "preact";
import { useId } from "preact/hooks";
import { Icon, type IconGlyph } from "./Icon";

type ButtonProps = JSX.IntrinsicElements["button"] & {
  variant?: "primary" | "secondary" | "quiet";
};

export function Button({
  variant = "secondary",
  type = "button",
  class: className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      class={`ui-button ui-button--${variant}${className ? ` ${className}` : ""}`}
    />
  );
}

type IconButtonProps = Omit<ButtonProps, "children" | "aria-label"> & {
  label: string;
  glyph: IconGlyph;
};

export function IconButton({
  label,
  glyph,
  class: className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      {...props}
      aria-label={label}
      class={`ui-icon-button${className ? ` ${className}` : ""}`}
    >
      <Icon glyph={glyph} />
    </Button>
  );
}

type FieldBinding = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

type FieldProps = {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (binding: FieldBinding) => ComponentChildren;
};

export function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptions = [
    hint && `${controlId}-hint`,
    error && `${controlId}-error`,
  ].filter(Boolean);
  const binding: FieldBinding = {
    id: controlId,
    "aria-describedby": descriptions.length
      ? descriptions.join(" ")
      : undefined,
    "aria-invalid": error ? true : undefined,
  };

  return (
    <div class="ui-field">
      <label class="ui-field-label" for={controlId}>
        {label}
        {required && <span class="ui-meta"> (required)</span>}
      </label>
      {hint && (
        <p class="ui-meta" id={`${controlId}-hint`}>
          {hint}
        </p>
      )}
      {children(binding)}
      {error && (
        <p class="ui-field-error" id={`${controlId}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

type InputProps = Omit<JSX.IntrinsicElements["input"], "type">;

export function TextInput({ class: className, ...props }: InputProps) {
  return (
    <input
      {...props}
      type="text"
      class={`ui-input${className ? ` ${className}` : ""}`}
    />
  );
}

export function MoneyInput({
  class: className,
  ...props
}: Omit<InputProps, "inputMode">) {
  return (
    <TextInput
      {...props}
      inputMode="decimal"
      class={`money${className ? ` ${className}` : ""}`}
    />
  );
}

export function DateInput({ class: className, ...props }: InputProps) {
  return (
    <input
      {...props}
      type="date"
      class={`ui-input ui-date${className ? ` ${className}` : ""}`}
    />
  );
}

export function Select({
  class: className,
  ...props
}: JSX.IntrinsicElements["select"]) {
  return (
    <select
      {...props}
      class={`ui-input ui-select${className ? ` ${className}` : ""}`}
    />
  );
}

export function Checkbox({
  id,
  label,
  ...props
}: Omit<InputProps, "class"> & { label: string }) {
  const generatedId = useId();
  return (
    <label class="ui-checkbox" for={id ?? generatedId}>
      <input {...props} id={id ?? generatedId} type="checkbox" />
      <span>{label}</span>
    </label>
  );
}
