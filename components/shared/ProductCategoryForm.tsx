"use client";

import { toaster } from "@/components/ui/toaster";
import { CreateProductCategoryInputSchema } from "@/schema/productCategory";
import { useAddProductCategory } from "@/hooks/productCategory";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Button,
  ButtonProps,
  createOverlay,
  Dialog,
  Field,
  Fieldset,
  Input,
  Portal,
  Stack,
} from "@chakra-ui/react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { LuPlus } from "react-icons/lu";
import FormButton from "./FormButton";
import { FormFieldset } from "./FormFieldset";

export const productCategoryDialog = createOverlay((props) => {
  const { businessId } = useParams<{ businessId?: string }>();
  const { trigger, isMutating } = useAddProductCategory(businessId);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: standardSchemaResolver(CreateProductCategoryInputSchema),
    mode: "onBlur",
  });

  const onSubmit = handleSubmit(async (categoryData) => {
    const promise = toaster.promise(trigger(categoryData), {
      loading: { title: "Creating category...", description: "Please wait" },
      success: (category) => ({
        title: "Creation successful",
        description: `${category.name} category has been created`,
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
              <FormFieldset>
                <Stack>
                  <Fieldset.Legend>Product Category details</Fieldset.Legend>
                  <Fieldset.HelperText>
                    Please provide the product category details below.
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

                <Button
                  onClick={onSubmit}
                  variant={"outline"}
                  alignSelf={"flex-start"}
                  disabled={!isValid || isSubmitting || isMutating}
                  loading={isSubmitting || isMutating}
                >
                  Submit
                </Button>
              </FormFieldset>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
});

export const ProductCategoryForm = (props: ButtonProps) => {
  return (
    <FormButton
      {...props}
      onClick={() => {
        productCategoryDialog.open("product-category-form", {});
      }}
    >
      <LuPlus />
      New Category
    </FormButton>
  );
};

export const ProductCategoryFormViewport = productCategoryDialog.Viewport;
