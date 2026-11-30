import type { ComponentChildren } from "preact";
import { DateInput, Field, MoneyInput, Select, TextInput } from "../ui";

export type Errors = Record<string, string>;

interface InputProps {
  name: string;
  label: string;
  initial?: string;
  errors?: Errors;
  required?: boolean;
  hint?: string;
  testId?: string;
  maxLength?: number;
}

export function InputField({
  name,
  label,
  initial,
  errors,
  required,
  hint,
  testId,
  maxLength,
  kind = "text",
}: InputProps & { kind?: "text" | "date" | "money" }) {
  const Input =
    kind === "date" ? DateInput : kind === "money" ? MoneyInput : TextInput;
  return (
    <Field label={label} error={errors?.[name]} required={required} hint={hint}>
      {(binding) => (
        <Input
          {...binding}
          name={name}
          defaultValue={initial}
          required={required}
          maxLength={maxLength}
          data-testid={testId}
        />
      )}
    </Field>
  );
}

export function SelectField({
  name,
  label,
  initial,
  errors,
  required,
  hint,
  testId,
  children,
  value,
  onChange,
}: InputProps & {
  children: ComponentChildren;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <Field label={label} error={errors?.[name]} required={required} hint={hint}>
      {(binding) => (
        <Select
          {...binding}
          name={name}
          defaultValue={initial}
          value={value}
          onChange={
            onChange
              ? (event) => onChange(event.currentTarget.value)
              : undefined
          }
          required={required}
          data-testid={testId}
        >
          {children}
        </Select>
      )}
    </Field>
  );
}

export function valueOf(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

export function integer(
  value: string,
  min: number,
  max: number,
): number | null {
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max
    ? number
    : null;
}
