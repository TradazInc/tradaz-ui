"use client";

import { useStores } from "@/hooks/store";
import { CreateProductInputData, emptyTeamVariation } from "@/schema/product";
import {
  Button,
  createListCollection,
  Field,
  Fieldset,
  NumberInput,
  Portal,
  Select,
  Spinner,
} from "@chakra-ui/react";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import { useFormPending } from "./FormPendingContext";
import { deleteRow } from "@/utilities/deleteRow";
import { useRemoveStoreVariation } from "@/hooks/product";

interface Props {
  variationIndex: number;
}

const TeamVariationField = ({ variationIndex }: Props) => {
  // Fetch data
  const { businessId } = useParams<{ businessId?: string }>();
  const { data, isLoading, error, mutate } = useStores(businessId);
  const { isPending, setIsPending } = useFormPending();
  const { trigger } = useRemoveStoreVariation(businessId);

  // Create collection data (chakra)
  const storeCollection = useMemo(
    () =>
      createListCollection({
        items: data ?? [],
        itemToValue: (item) => item?.id,
        itemToString: (item) => item.name,
      }),
    [data],
  );

  // Initialize hook form
  const {
    control,
    getValues,
    formState: { errors },
  } = useFormContext<CreateProductInputData>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: `variations.${variationIndex}.teamVariations`,
  });

  const teamVariationErrors =
    errors.variations?.[variationIndex]?.teamVariations;

  const removeStoreVariation = async (index: number) => {
    try {
      setIsPending(true);
      const { id, teamId } = getValues(
        `variations.${variationIndex}.teamVariations.${index}`,
      ); // review*
      await deleteRow(id, (id) => trigger({ id, teamId }), "branch quantity");
      remove(index);
    } catch {
      // Error displayed by toaster
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Fieldset.Root invalid={!!teamVariationErrors?.root?.message}>
      <Fieldset.Legend>Quantity</Fieldset.Legend>
      {fields.map((field, index) => (
        <Fieldset.Content
          p={4}
          borderWidth={"thin"}
          key={field.id}
          alignItems={"end"}
          borderRadius={"md"}
          flexDirection={"row"}
        >
          <Field.Root
            required
            invalid={!!teamVariationErrors?.[index]?.teamId || error}
          >
            <Field.Label>
              Branch <Field.RequiredIndicator />
            </Field.Label>
            <Controller
              control={control}
              name={`variations.${variationIndex}.teamVariations.${index}.teamId`}
              render={({ field }) => (
                <Select.Root
                  name={field.name}
                  value={field.value ? [field.value] : []}
                  onValueChange={({ value }) => {
                    field.onChange(value[0] ?? "");
                    field.onBlur();
                  }}
                  onInteractOutside={() => field.onBlur()}
                  collection={storeCollection}
                >
                  <Select.HiddenSelect />
                  <Select.Control>
                    <Select.Trigger>
                      <Select.ValueText placeholder="Select branch" />
                    </Select.Trigger>
                    <Select.IndicatorGroup>
                      <Select.ClearTrigger />
                      {isLoading ? <Spinner size="sm" /> : <Select.Indicator />}
                    </Select.IndicatorGroup>
                  </Select.Control>
                  <Portal>
                    <Select.Positioner>
                      <Select.Content>
                        {storeCollection.items.map((store) => (
                          <Select.Item item={store} key={store.id}>
                            {store.name}
                            <Select.ItemIndicator />
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select.Positioner>
                  </Portal>
                </Select.Root>
              )}
            />
            {error && (
              <Button
                w={"full"}
                size={"sm"}
                variant={"subtle"}
                onClick={() => mutate()}
              >
                Click to retry
              </Button>
            )}
            <Field.HelperText>Branch with variation available</Field.HelperText>
            <Field.ErrorText>
              {error
                ? "Branches unavailable. Retry to continue."
                : teamVariationErrors?.[index]?.teamId?.message}
            </Field.ErrorText>
          </Field.Root>

          <Field.Root
            required
            invalid={!!teamVariationErrors?.[index]?.quantity}
          >
            <Field.Label>
              Quantity <Field.RequiredIndicator />
            </Field.Label>
            <Controller
              control={control}
              name={`variations.${variationIndex}.teamVariations.${index}.quantity`}
              render={({ field }) => (
                <NumberInput.Root
                  min={0}
                  step={1}
                  w={"full"}
                  name={field.name}
                  disabled={field.disabled}
                  formatOptions={{ maximumFractionDigits: 0 }}
                  value={
                    Number.isNaN(field.value) ? "" : field.value.toString()
                  }
                  onValueChange={({ valueAsNumber }) =>
                    field.onChange(valueAsNumber)
                  }
                >
                  <NumberInput.Control />
                  <NumberInput.Input onBlur={field.onBlur} />
                </NumberInput.Root>
              )}
            />
            <Field.HelperText>
              Quantity of variation at the branch
            </Field.HelperText>
            <Field.ErrorText>
              {teamVariationErrors?.[index]?.quantity?.message}
            </Field.ErrorText>
          </Field.Root>

          <DeleteIconButton
            size="sm"
            variant="outline"
            alignSelf={"center"}
            aria-label="Remove branch"
            disabled={isPending}
            onClick={() => removeStoreVariation(index)}
          >
            <LuTrash2 />
          </DeleteIconButton>
        </Fieldset.Content>
      ))}

      <Button
        size={"sm"}
        variant={"outline"}
        alignSelf={"flex-start"}
        onClick={() => append(emptyTeamVariation)}
      >
        <LuPlus /> Add Branch
      </Button>

      <Fieldset.ErrorText>
        {teamVariationErrors?.root?.message}
      </Fieldset.ErrorText>
    </Fieldset.Root>
  );
};

export default TeamVariationField;
