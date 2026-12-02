"use client";

import { toaster } from "@/components/ui/toaster";
import {
  useAddSizeTypes,
  useRemoveSize,
  useUpdateSizeType,
} from "@/hooks/sizeType";
import {
  CreateSizeTypeInputData,
  CreateSizeTypeInputSchema,
  emptySize,
  emptySizeType,
  formSizeType,
  GetAllSizeTypeOutputData,
} from "@/schema/sizeType";
import { deleteRow } from "@/utilities/deleteRow";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Button,
  ButtonProps,
  createOverlay,
  Dialog,
  Field,
  Fieldset,
  IconButton,
  Input,
  Portal,
  Stack,
} from "@chakra-ui/react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useParams } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { EditIconButton } from "./EditIconButton";
import FormButton from "./FormButton";
import { DeleteIconButton } from "./DeleteIconButton";

interface Props {
  sizeType?: GetAllSizeTypeOutputData["data"][number];
}

export const productSizeDialog = createOverlay<Props>(
  ({ sizeType, ...props }) => {
    const { businessId } = useParams<{ businessId?: string }>();
    const add = useAddSizeTypes(businessId);
    const update = useUpdateSizeType(businessId);
    const removeSize = useRemoveSize(businessId);
    const isMutating =
      add.isMutating || update.isMutating || removeSize.isMutating;

    const {
      control,
      register,
      getValues,
      handleSubmit,
      formState: { errors, isSubmitting, isValid },
    } = useForm<CreateSizeTypeInputData>({
      resolver: standardSchemaResolver(CreateSizeTypeInputSchema),
      defaultValues: sizeType ? formSizeType(sizeType) : emptySizeType,
      mode: "onBlur",
    });

    const { fields, append, remove } = useFieldArray({
      control,
      name: "sizes",
    });

    const removeSizeRow = async (index: number) => {
      try {
        await deleteRow(
          getValues(`sizes.${index}.id`),
          (id) => removeSize.trigger(id),
          "size",
        );
        remove(index);
      } catch {} // Error displayed by toaster
    };

    const save = (data: CreateSizeTypeInputData) =>
      sizeType ? update.trigger({ id: sizeType.id, data }) : add.trigger(data);

    const onSubmit = handleSubmit(async (sizeTypeData) => {
      const promise = toaster.promise(save(sizeTypeData), {
        loading: {
          title: sizeType ? "Updating size type..." : "Creating size type...",
          description: "Please wait",
        },
        success: (result) => ({
          title: sizeType ? "Update successful" : "Creation successful",
          description: `${result.name} size type has been ${sizeType ? "updated" : "created"}`,
        }),
        error: errorToastOptions,
      });
      if (!promise) return;
      try {
        await promise.unwrap();
        props.onOpenChange?.({ open: false });
      } catch {} // Error displayed by toaster
    });

    return (
      <Dialog.Root {...props} size={"lg"} lazyMount>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Body>
                <Fieldset.Root
                  w={"full"}
                  size={"lg"}
                  mx={"auto"}
                  px={{ base: 4, md: 0 }}
                  maxW={{ base: "full", md: "2xl", xl: "4xl" }}
                >
                  <Stack>
                    <Fieldset.Legend>Size type details</Fieldset.Legend>
                    <Fieldset.HelperText>
                      Please provide the size type details below.
                    </Fieldset.HelperText>
                  </Stack>

                  <Fieldset.Content>
                    <Field.Root required invalid={!!errors.name}>
                      <Field.Label>
                        Name <Field.RequiredIndicator />
                      </Field.Label>
                      <Input
                        placeholder="e.g., Footwears"
                        {...register("name")}
                      />
                      <Field.ErrorText>{errors.name?.message}</Field.ErrorText>
                    </Field.Root>
                  </Fieldset.Content>

                  <Fieldset.Root invalid={!!errors.sizes?.root?.message}>
                    <Fieldset.Legend>Sizes</Fieldset.Legend>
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
                          invalid={!!errors?.sizes?.[index]?.value}
                        >
                          <Field.Label>
                            Size <Field.RequiredIndicator />
                          </Field.Label>
                          <Input
                            placeholder="e.g., XL"
                            {...register(`sizes.${index}.value`)}
                          />
                          <Field.ErrorText>
                            {errors?.sizes?.[index]?.value?.message}
                          </Field.ErrorText>
                        </Field.Root>

                        <DeleteIconButton
                          size="sm"
                          type="button"
                          variant="subtle"
                          aria-label="Remove size"
                          // a saved size type keeps at least one size
                          disabled={
                            removeSize.isMutating ||
                            (!!sizeType && fields.length === 1)
                          }
                          onClick={() => removeSizeRow(index)}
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
                      onClick={() => append(emptySize)}
                    >
                      <LuPlus /> Add size
                    </Button>

                    <Fieldset.ErrorText>
                      {errors.sizes?.root?.message}
                    </Fieldset.ErrorText>
                  </Fieldset.Root>

                  <Button
                    onClick={onSubmit}
                    variant={"outline"}
                    alignSelf={"flex-start"}
                    disabled={!isValid || isSubmitting || isMutating}
                    loading={isSubmitting || isMutating}
                  >
                    {sizeType ? "Update" : "Submit"}
                  </Button>
                </Fieldset.Root>
              </Dialog.Body>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    );
  },
);

export const ProductSizeForm = (props: ButtonProps) => {
  return (
    <FormButton
      {...props}
      onClick={() => {
        productSizeDialog.open("product-size-form", {});
      }}
    >
      <LuPlus />
      New Product Size
    </FormButton>
  );
};

export const EditProductSizeButton = ({ sizeType }: Required<Props>) => (
  <EditIconButton
    aria-label="Edit size type"
    onClick={() =>
      productSizeDialog.open(`product-size-form-${sizeType.id}`, { sizeType })
    }
  />
);

export const ProductSizeFormViewport = productSizeDialog.Viewport;
