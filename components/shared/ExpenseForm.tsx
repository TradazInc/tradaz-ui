"use client";

import { toaster } from "@/components/ui/toaster";
import { MAX_FILE_SIZE, MAX_FILES } from "@/data/constants";
import {
  useAddExpense,
  useRemoveExpenseImages,
  useUpdateExpense,
} from "@/hooks/expense";
import { useStores } from "@/hooks/store";
import {
  CreateExpenseInputData,
  CreateExpenseInputSchema,
  emptyExpense,
  ExpenseOutputData,
  formExpense,
} from "@/schema/expense";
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
  expense?: ExpenseOutputData;
}

const ExpenseForm = ({ expense }: Props) => {
  const { businessId } = useParams<{ businessId?: string }>();
  const add = useAddExpense(businessId);
  const update = useUpdateExpense(businessId);
  const removeImages = useRemoveExpenseImages(businessId);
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
    resolver: standardSchemaResolver(CreateExpenseInputSchema),
    defaultValues: expense ? formExpense(expense) : emptyExpense,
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

  const save = (data: CreateExpenseInputData) =>
    expense ? update.trigger({ id: expense.id, data }) : add.trigger(data);

  const onSubmit = handleSubmit(async (expenseData) => {
    const promise = toaster.promise(save(expenseData), {
      loading: {
        title: expense ? "Updating expense..." : "Creating expense...",
        description: "Please wait",
      },
      success: (result) => ({
        title: expense ? "Update successful" : "Creation successful",
        description: `${result.name} expense has been ${expense ? "updated" : "created"}`,
      }),
      error: errorToastOptions,
    });
    if (!promise) return;
    try {
      await promise.unwrap();
      if (!expense) reset(emptyExpense);
      push(`${computePath(businessId)}/expenses`);
    } catch {} // Error displayed by toaster
  });

  return (
    <FormFieldset>
      <Stack>
        <Fieldset.Legend asChild>
          <HeaderText>Expenses</HeaderText>
        </Fieldset.Legend>
        <Fieldset.HelperText>
          Please provide the expense details below.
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
                removeDisabled={!!expense && field.value.length === 1}
              />
              <Field.HelperText>
                Upload photos of the expense receipts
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
            <Input placeholder="e.g., Branch rent" {...register("name")} />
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
              Branch the expense belongs to. Leave empty for a business wide
              expense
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
            A short description of the expense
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
        {expense ? "Update" : "Submit"}
      </Button>
    </FormFieldset>
  );
};

export default ExpenseForm;
