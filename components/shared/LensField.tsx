"use client";

import { PasswordInput } from "@/components/ui/password-input";
import { Field, Input } from "@chakra-ui/react";
import { Lens } from "@hookform/lenses";
import { useController } from "react-hook-form";

interface Prop {
  lens: Lens<string>;
  label: string;
  helperText?: string;
  placeholder?: string;
  required?: boolean;
  secret?: boolean;
}

export function LensField({
  lens,
  label,
  helperText,
  placeholder,
  required,
  secret,
}: Prop) {
  const { field, fieldState } = useController(lens.interop());
  const FieldInput = secret ? PasswordInput : Input;

  return (
    <Field.Root required={required} invalid={fieldState.invalid}>
      <Field.Label>
        {label} {required && <Field.RequiredIndicator />}
      </Field.Label>
      <FieldInput
        {...field}
        value={field.value ?? ""}
        // optional fields are left out when blank
        onChange={(e) =>
          field.onChange(e.target.value || (required ? "" : undefined))
        }
        placeholder={placeholder}
      />
      {helperText && <Field.HelperText>{helperText}</Field.HelperText>}
      <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
    </Field.Root>
  );
}
