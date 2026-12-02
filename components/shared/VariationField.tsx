"use client";

import { CreateProductInputData, emptyVariation } from "@/schema/product";
import { GetAllSizeTypeOutputData } from "@/schema/sizeType";
import {
  Box,
  Button,
  ButtonGroup,
  ColorPicker,
  createListCollection,
  Field,
  Fieldset,
  GridItem,
  HStack,
  IconButton,
  NumberInput,
  parseColor,
  Portal,
  Select,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { useMemo } from "react";
import {
  Control,
  Controller,
  FieldErrors,
  useFieldArray,
  UseFormGetValues,
  useWatch,
} from "react-hook-form";
import { LuCopy, LuPlus, LuTrash2 } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import FormInputGrid from "./FormInputGrid";
import TeamVariationField from "./TeamVariationField";

interface Props {
  control: Control<CreateProductInputData>;
  errors: FieldErrors<CreateProductInputData>;
  getValues: UseFormGetValues<CreateProductInputData>;
  sizeTypes: GetAllSizeTypeOutputData["data"];
  isLoading: boolean;
  onDeleteVariation?: (index: number) => Promise<void>;
  onDeleteTeamVariation?: (
    variationIndex: number,
    index: number,
  ) => Promise<void>;
  isDeleting?: boolean;
  keepLastRow?: boolean;
}

const VariationField = ({
  control,
  errors,
  getValues,
  sizeTypes,
  isLoading,
  onDeleteVariation,
  onDeleteTeamVariation,
  isDeleting,
  keepLastRow,
}: Props) => {
  const { fields, append, insert, remove } = useFieldArray({
    control,
    name: "variations",
  });

  // Insert a deep copy of the variation's current values directly below it.
  // Ids are dropped so the copy is created, not saved over the original
  const duplicate = (index: number) => {
    const variation = structuredClone(getValues(`variations.${index}`));
    insert(index + 1, {
      ...variation,
      id: undefined,
      teamVariations: variation.teamVariations.map((tv) => ({
        ...tv,
        id: undefined,
      })),
    });
  };

  const removeVariation = async (index: number) => {
    try {
      await onDeleteVariation?.(index);
      remove(index);
    } catch {} // Error displayed by toaster
  };

  // Recompute size collection when size type changes
  const selectedSizeTypeId = useWatch({ control, name: "sizeTypeId" });
  const sizeCollection = useMemo(
    () =>
      createListCollection({
        items:
          sizeTypes.find((sizeType) => sizeType.id === selectedSizeTypeId)
            ?.sizes ?? [],
        itemToValue: (item) => item.id,
        itemToString: (item) => item.value,
      }),
    [sizeTypes, selectedSizeTypeId],
  );

  return (
    <Fieldset.Root invalid={!!errors.variations?.root?.message}>
      <Fieldset.Legend>Variations</Fieldset.Legend>
      {fields.map((variation, index) => (
        <Fieldset.Content
          p={4}
          bg={"bg.panel"}
          key={variation.id}
          borderWidth={"1px"}
          borderRadius={"md"}
        >
          <HStack justify="space-between" mb={4}>
            <Text fontWeight="medium">Variation {index + 1}</Text>
            <ButtonGroup size={"sm"} variant={"outline"}>
              <IconButton
                aria-label="Duplicate variation"
                onClick={() => duplicate(index)}
              >
                <LuCopy />
              </IconButton>
              <DeleteIconButton
                aria-label="Remove variation"
                disabled={isDeleting || (keepLastRow && fields.length === 1)}
                onClick={() => removeVariation(index)}
              >
                <LuTrash2 />
              </DeleteIconButton>
            </ButtonGroup>
          </HStack>

          <FormInputGrid>
            <Field.Root invalid={!!errors.variations?.[index]?.sizeId}>
              <Field.Label>Size</Field.Label>
              <Controller
                control={control}
                name={`variations.${index}.sizeId`}
                render={({ field }) => (
                  <Select.Root
                    name={field.name}
                    value={field.value ? [field.value] : []}
                    disabled={!selectedSizeTypeId}
                    onValueChange={({ value }) => {
                      field.onChange(value[0] ?? "");
                      field.onBlur();
                    }}
                    onInteractOutside={() => field.onBlur()}
                    collection={sizeCollection}
                  >
                    <Select.HiddenSelect />
                    <Select.Control>
                      <Select.Trigger>
                        <Select.ValueText placeholder={"Select size"} />
                      </Select.Trigger>
                      <Select.IndicatorGroup>
                        <Select.ClearTrigger />
                        {isLoading ? (
                          <Spinner size="sm" />
                        ) : (
                          <Select.Indicator />
                        )}
                      </Select.IndicatorGroup>
                    </Select.Control>
                    <Portal>
                      <Select.Positioner>
                        <Select.Content>
                          {sizeCollection.size > 0 ? (
                            sizeCollection.items.map((size) => (
                              <Select.Item item={size} key={size.id}>
                                {size.value}
                                <Select.ItemIndicator />
                              </Select.Item>
                            ))
                          ) : (
                            <Box>No sizes found</Box>
                          )}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                )}
              />
              <Field.HelperText>
                {!selectedSizeTypeId && "Select a size type first"}
              </Field.HelperText>
              <Field.ErrorText>
                {errors.variations?.[index]?.sizeId?.message}
              </Field.ErrorText>
            </Field.Root>

            <Field.Root required invalid={!!errors.variations?.[index]?.color}>
              <Field.Label>
                Color <Field.RequiredIndicator />
              </Field.Label>
              <Controller
                name={`variations.${index}.color`}
                control={control}
                render={({ field }) => (
                  <ColorPicker.Root
                    w={"full"}
                    name={field.name}
                    value={parseColor(field.value)}
                    onValueChange={({ value }) =>
                      field.onChange(value.toString("hex"))
                    }
                    onInteractOutside={() => field.onBlur()}
                  >
                    <ColorPicker.HiddenInput />
                    <ColorPicker.Control>
                      <ColorPicker.Input />
                      <ColorPicker.Trigger />
                    </ColorPicker.Control>
                    <Portal>
                      <ColorPicker.Positioner>
                        <ColorPicker.Content>
                          <ColorPicker.Area />
                          <HStack>
                            <ColorPicker.EyeDropper
                              size="sm"
                              variant="outline"
                            />
                            <ColorPicker.Sliders />
                          </HStack>
                        </ColorPicker.Content>
                      </ColorPicker.Positioner>
                    </Portal>
                  </ColorPicker.Root>
                )}
              />
              <Field.ErrorText>
                {errors.variations?.[index]?.color?.message}
              </Field.ErrorText>
            </Field.Root>

            <GridItem colSpan={{ base: 1, md: 2 }}>
              <Field.Root
                required
                invalid={!!errors.variations?.[index]?.price}
              >
                <Field.Label>
                  Price <Field.RequiredIndicator />
                </Field.Label>
                <Controller
                  control={control}
                  name={`variations.${index}.price`}
                  render={({ field }) => (
                    <NumberInput.Root
                      min={0}
                      step={0.01}
                      w={"full"}
                      name={field.name}
                      disabled={field.disabled}
                      formatOptions={{
                        style: "currency",
                        currency: "NGN",
                        currencyDisplay: "narrowSymbol",
                        currencySign: "accounting",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      }}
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
                <Field.ErrorText>
                  {errors.variations?.[index]?.price?.message}
                </Field.ErrorText>
              </Field.Root>
            </GridItem>
          </FormInputGrid>

          <TeamVariationField
            control={control}
            errors={errors}
            variationIndex={index}
            isDeleting={isDeleting}
            keepLastRow={keepLastRow}
            onDelete={(tvIndex) =>
              onDeleteTeamVariation?.(index, tvIndex) ?? Promise.resolve()
            }
          />
        </Fieldset.Content>
      ))}

      <Button
        size={"sm"}
        variant={"outline"}
        alignSelf={"flex-start"}
        onClick={() => append(emptyVariation)}
      >
        <LuPlus /> Add Variation
      </Button>

      <Fieldset.ErrorText>
        {errors.variations?.root?.message}
      </Fieldset.ErrorText>
    </Fieldset.Root>
  );
};

export default VariationField;
