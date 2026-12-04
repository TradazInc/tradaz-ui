"use client";

import {
  UpdateTerminalConfigInputData,
  emptyTerminalConfig,
} from "@/schema/posConfig";
import { Button, Fieldset } from "@chakra-ui/react";
import { Lens } from "@hookform/lenses";
import { useFieldArray } from "react-hook-form";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import { LensField } from "./LensField";

interface Props {
  lens: Lens<UpdateTerminalConfigInputData[]>;
  error?: string;
  keepOne: boolean;
  isRemoving: boolean;
  onRemove: (index: number) => Promise<boolean>;
}

export function TerminalFields({
  lens,
  error,
  keepOne,
  isRemoving,
  onRemove,
}: Props) {
  const { fields, append, remove } = useFieldArray(lens.interop());

  return (
    <Fieldset.Root invalid={!!error}>
      <Fieldset.Legend>Terminals</Fieldset.Legend>
      {lens.map(fields, (field, terminal, index) => (
        <Fieldset.Content
          p={4}
          borderWidth={"thin"}
          key={field.id}
          alignItems={"end"}
          borderRadius={"md"}
          flexDirection={"row"}
        >
          <LensField
            lens={terminal.focus("name")}
            label="Name"
            placeholder="e.g., Counter 1"
            required
          />
          <LensField
            lens={terminal.focus("serialNumber")}
            label="Serial number"
            placeholder="e.g., 2059FT00123"
            required
          />
          <DeleteIconButton
            size="sm"
            type="button"
            variant="subtle"
            aria-label="Remove terminal"
            disabled={isRemoving || (keepOne && fields.length === 1)}
            onClick={async () => {
              if (await onRemove(index)) remove(index);
            }}
          >
            <LuTrash2 />
          </DeleteIconButton>
        </Fieldset.Content>
      ))}

      <Button
        size="sm"
        type="button"
        variant="outline"
        alignSelf="flex-start"
        onClick={() => append(emptyTerminalConfig)}
      >
        <LuPlus /> Add terminal
      </Button>

      <Fieldset.ErrorText>{error}</Fieldset.ErrorText>
    </Fieldset.Root>
  );
}
