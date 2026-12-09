"use client";

import { toaster } from "@/components/ui/toaster";
import { MAX_FILE_SIZE, MAX_FILES } from "@/data/constants";
import {
  useAddRevenue,
  useRemoveRevenueImages,
  useUpdateRevenue,
} from "@/hooks/revenue";
import { useStores } from "@/hooks/store";
import {
  CreateRevenueInputData,
  CreateRevenueInputSchema,
  emptyRevenue,
  formRevenue,
  RevenueOutputData,
} from "@/schema/revenue";
import { computePath } from "@/utilities/computePath";
import { deleteRow } from "@/utilities/deleteRow";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Button,
  createListCollection,
  Field,
  Fieldset,
  Input,
  NumberInput,
  Portal,
  Select,
  Spinner,
  Stack,
  Textarea,
} from "@chakra-ui/react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { FormFieldset } from "./FormFieldset";
import FormInputGrid from "./FormInputGrid";
import HeaderText from "./HeaderText";
import { UploadDialog } from "./UploadDialog";

interface Props {
  revenue?: RevenueOutputData;
}

const RevenueForm = ({ revenue }: Props) => {
  const { businessId } = useParams<{ businessId?: string }>();
  const add = useAddRevenue(businessId);
  const update = useUpdateRevenue(businessId);
  const removeImages = useRemoveRevenueImages(businessId);
  const [isPending, setIsPending] = useState(false);
  const isMutating = add.isMutating || update.isMutating || isPending;
  const { data, isLoading, error, mutate } = useStores(businessId);
  const { push } = useRouter();

  const storeCollection = useMemo(
    () =>
      createListCollection({
        items: data ?? [],
        itemToValue: (item) => item?.id,
        itemToString: (item) => item.name,
      }),
    [data],
  );

  const {
    reset,
    control,
    register,
    setValue,
    getValues,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: standardSchemaResolver(CreateRevenueInputSchema),
    defaultValues: revenue ? formRevenue(revenue) : emptyRevenue,
    mode: "onBlur",
  });

  const removeImage = async (index: number) => {
    const images = getValues("images");
    try {
      setIsPending(true);
      await deleteRow(
        images[index]?.id,
        (id) => removeImages.trigger([id]),
        "receipt",
      );
      setValue(
        "images",
        images.filter((_, i) => i !== index),
        { shouldDirty: true, shouldValidate: true },
      );
    } catch {
      // Error displayed by toaster
    } finally {
      setIsPending(false);
    }
  };

  const save = (data: CreateRevenueInputData) =>
    revenue ? update.trigger({ id: revenue.id, data }) : add.trigger(data);

  const onSubmit = handleSubmit(async (revenueData) => {
    const promise = toaster.promise(save(revenueData), {
      loading: {
        title: revenue ? "Updating revenue..." : "Creating revenue...",
        description: "Please wait",
      },
      success: (result) => ({
        title: revenue ? "Update successful" : "Creation successful",
        description: `${result.name} revenue has been ${revenue ? "updated" : "created"}`,
      }),
      error: errorToastOptions,
    });
    if (!promise) return;
    try {
      await promise.unwrap();
      if (!revenue) reset(emptyRevenue);
      push(`${computePath(businessId)}/revenue`);
    } catch {} // Error displayed by toaster
  });

  return (
    <FormFieldset>
      <Stack>
        <Fieldset.Legend asChild>
          <HeaderText>Revenue</HeaderText>
        </Fieldset.Legend>
        <Fieldset.HelperText>
          Please provide the revenue details below.
        </Fieldset.HelperText>
      </Stack>

      <Fieldset.Content>
        <Controller
          control={control}
          name={"images"}
          render={({ field, fieldState }) => (
            <Field.Root required invalid={!!fieldState.error}>
              <Field.Label>
                Receipts <Field.RequiredIndicator />
              </Field.Label>
              <UploadDialog
                disabled={isPending}
                maxFiles={MAX_FILES}
                maxFileSize={MAX_FILE_SIZE}
                value={field.value.map(({ url }) => url)}
                onUpload={(url) => {
                  field.onChange([...getValues("images"), { url }]); // merge existing image data
                  field.onBlur();
                }}
                onRemove={removeImage}
                removeDisabled={!!revenue && field.value.length === 1}
              />
              <Field.HelperText>
                Upload photos of the revenue receipts
              </Field.HelperText>
              <Field.ErrorText>{fieldState.error?.message}</Field.ErrorText>
            </Field.Root>
          )}
        />

        <FormInputGrid>
          <Field.Root required invalid={!!errors.name}>
            <Field.Label>
              Name <Field.RequiredIndicator />
            </Field.Label>
            <Input placeholder="e.g., Branch sponsor" {...register("name")} />
            <Field.ErrorText>{errors.name?.message}</Field.ErrorText>
          </Field.Root>

          <Field.Root required invalid={!!errors.amount}>
            <Field.Label>
              Amount <Field.RequiredIndicator />
            </Field.Label>
            <Controller
              control={control}
              name={"amount"}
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
            <Field.ErrorText>{errors.amount?.message}</Field.ErrorText>
          </Field.Root>

          <Field.Root invalid={!!errors.teamId || error}>
            <Field.Label>Branch</Field.Label>
            <Controller
              control={control}
              name={"teamId"}
              render={({ field }) => (
                <Select.Root
                  name={field.name}
                  disabled={field.disabled}
                  value={field.value ? [field.value] : []}
                  onValueChange={({ value }) => {
                    field.onChange(value[0]);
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
                type={"button"}
                variant={"subtle"}
                loading={isLoading}
                onClick={() => mutate()}
              >
                Click to retry
              </Button>
            )}
            <Field.HelperText>
              Branch the revenue belongs to. Leave empty for a business wide
              revenue
            </Field.HelperText>
            <Field.ErrorText>
              {error
                ? "Branches unavailable. Retry to continue."
                : errors.teamId?.message}
            </Field.ErrorText>
          </Field.Root>
        </FormInputGrid>

        <Field.Root required invalid={!!errors.description}>
          <Field.Label>
            Description <Field.RequiredIndicator />
          </Field.Label>
          <Textarea
            autoresize
            placeholder="e.g., Rent for the month of March"
            {...register("description")}
          />
          <Field.HelperText>
            A short description of the revenue
          </Field.HelperText>
          <Field.ErrorText>{errors.description?.message}</Field.ErrorText>
        </Field.Root>
      </Fieldset.Content>

      <Button
        onClick={onSubmit}
        variant={"outline"}
        alignSelf={"flex-start"}
        disabled={!isValid || isSubmitting || isMutating}
        loading={isSubmitting || isMutating}
      >
        {revenue ? "Update" : "Submit"}
      </Button>
    </FormFieldset>
  );
};

export default RevenueForm;
