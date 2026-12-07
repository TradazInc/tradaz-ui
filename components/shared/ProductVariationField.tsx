"use client";

import { useRemoveVariation } from "@/hooks/product";
import { CreateProductInputData, emptyVariation } from "@/schema/product";
import { GetAllSizeTypeOutputData } from "@/schema/sizeType";
import { deleteRow } from "@/utilities/deleteRow";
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
import { useParams } from "next/navigation";
import { useMemo } from "react";
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { LuCopy, LuPlus, LuTrash2 } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import FormInputGrid from "./FormInputGrid";
import { useProductForm } from "./ProductFormContext";
import ProductTeamVariationField from "./ProductTeamVariationField";

interface Props {
  sizeTypes: GetAllSizeTypeOutputData["data"];
  isSizeTypeLoading: boolean;
}

const ProductVariationField = ({ sizeTypes, isSizeTypeLoading }: Props) => {
  // Fetch data
  const { businessId } = useParams<{ businessId?: string }>();
  const { trigger } = useRemoveVariation(businessId);
  const { isPending, setIsPending, product } = useProductForm();

  // Initialize hook form
  const {
    control,
    getValues,
    formState: { errors },
  } = useFormContext<CreateProductInputData>();

  const { fields, append, insert, remove } = useFieldArray({
    control,
    name: "variations",
  });
  const selectedSizeTypeId = useWatch({ control, name: "sizeTypeId" });

  // Recompute size collection when size type changes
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

  // deleting a variation deletes its store variations too
  const removeVariation = async (index: number) => {
    try {
      setIsPending(true);
      await deleteRow(
        getValues(`variations.${index}.id`),
        (id) => trigger(id),
        "variation",
      );
      remove(index);
    } catch {
      // Error displayed by toaster
    } finally {
      setIsPending(false);
    }
  };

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
              {/* inserting shifts rows, so block it while a delete is in flight */}
              <IconButton
                aria-label="Duplicate variation"
                disabled={isPending}
                onClick={() => duplicate(index)}
              >
                <LuCopy />
              </IconButton>
              {/* a saved product keeps at least one variation */}
              <DeleteIconButton
                aria-label="Remove variation"
                disabled={isPending || (!!product && fields.length === 1)}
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
                        {isSizeTypeLoading ? (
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

          <ProductTeamVariationField variationIndex={index} />
        </Fieldset.Content>
      ))}

      <Button
        size={"sm"}
        variant={"outline"}
        alignSelf={"flex-start"}
        disabled={isPending}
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

export default ProductVariationField;
