"use client";

import { useRemoveTerminalConfig } from "@/hooks/posConfig";
import { emptyTerminalConfig, PosConfigFormData } from "@/schema/posConfig";
import { deleteRow } from "@/utilities/deleteRow";
import { Button, Fieldset } from "@chakra-ui/react";
import { useLens } from "@hookform/lenses";
import { useParams } from "next/navigation";
import { useFieldArray, useFormContext } from "react-hook-form";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import { LensField } from "./LensField";
import { usePosConfigForm } from "./PosConfigFormContext";

export function PosTerminalFields() {
  // Fetch data
  const { businessId, storeId } = useParams<{
    businessId?: string;
    storeId?: string;
  }>();
  const { trigger } = useRemoveTerminalConfig(businessId, storeId);
  const { isPending, setIsPending, posConfig } = usePosConfigForm();

  // Initialize hook form
  const {
    control,
    getValues,
    formState: { errors },
  } = useFormContext<PosConfigFormData>();

  const lens = useLens({ control }).focus("terminalConfigs");
  const { fields, append, remove } = useFieldArray(lens.interop());
  const error = errors.terminalConfigs?.root?.message;

  // a saved terminal is deleted immediately, a new one is only removed
  const removeTerminal = async (index: number) => {
    try {
      setIsPending(true);
      await deleteRow(
        getValues(`terminalConfigs.${index}.id`),
        (id) => trigger(id),
        "terminal",
      );
      remove(index);
    } catch {
      // Error displayed by toaster
    } finally {
      setIsPending(false);
    }
  };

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
            // a saved pos config keeps at least one terminal
            disabled={isPending || (!!posConfig && fields.length === 1)}
            onClick={() => removeTerminal(index)}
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
