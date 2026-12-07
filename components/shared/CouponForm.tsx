"use client";

import { toaster } from "@/components/ui/toaster";
import { useAddCoupon, useUpdateCoupon } from "@/hooks/coupon";
import {
  CreateCouponInputData,
  CreateCouponInputSchema,
  emptyCoupon,
  formCoupon,
  GetAllCouponOutputItemData,
} from "@/schema/coupon";
import { DiscountType } from "@/schema/enums";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Button,
  Checkbox,
  createListCollection,
  createOverlay,
  DatePicker,
  Dialog,
  Field,
  Fieldset,
  Input,
  NumberInput,
  parseDate,
  Portal,
  Select,
  Stack,
} from "@chakra-ui/react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { LuCalendar, LuPlus } from "react-icons/lu";
import { EditIconButton } from "./EditIconButton";
import FormButton from "./FormButton";
import { FormFieldset } from "./FormFieldset";
import FormInputGrid from "./FormInputGrid";
import MemberSearch from "./MemberSearch";

interface Props {
  coupon?: GetAllCouponOutputItemData;
}

export const couponDialog = createOverlay<Props>(({ coupon, ...props }) => {
  const { businessId } = useParams<{ businessId?: string }>();
  const add = useAddCoupon(businessId);
  const update = useUpdateCoupon(businessId);
  const isMutating = add.isMutating || update.isMutating;

  const discountTypeCollection = useMemo(
    () =>
      createListCollection({
        items: [
          { label: "Fixed", value: DiscountType.fixed },
          { label: "Percentage", value: DiscountType.percentage },
        ],
      }),
    [],
  );

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: standardSchemaResolver(CreateCouponInputSchema),
    defaultValues: coupon ? formCoupon(coupon) : emptyCoupon,
    mode: "onBlur",
  });

  const save = (data: CreateCouponInputData) =>
    coupon ? update.trigger({ id: coupon.id, data }) : add.trigger(data);

  const onSubmit = handleSubmit(async (couponData) => {
    const promise = toaster.promise(save(couponData), {
      loading: {
        title: coupon ? "Updating coupon..." : "Creating coupon...",
        description: "Please wait",
      },
      success: (result) => ({
        title: coupon ? "Update successful" : "Creation successful",
        description: `${result.name} coupon has been ${coupon ? "updated" : "created"}`,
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
                  <Fieldset.Legend>Coupons</Fieldset.Legend>
                  <Fieldset.HelperText>
                    Please provide the coupon details below.
                  </Fieldset.HelperText>
                </Stack>

                <Fieldset.Content>
                  <FormInputGrid>
                    <Field.Root required invalid={!!errors.name}>
                      <Field.Label>
                        Name <Field.RequiredIndicator />
                      </Field.Label>
                      <Input
                        placeholder="e.g., Holiday"
                        {...register("name")}
                      />
                      <Field.ErrorText>{errors.name?.message}</Field.ErrorText>
                    </Field.Root>

                    <Controller
                      control={control}
                      name="memberId"
                      render={({ field }) => (
                        <Field.Root invalid={!!errors.memberId}>
                          <Field.Label>Member</Field.Label>
                          <MemberSearch
                            businessId={businessId}
                            searchField={"memberSearch"}
                            placeholder={"Search for a member"}
                            defaultMember={coupon?.member}
                            maxW={"full"}
                            name={field.name}
                            disabled={field.disabled}
                            value={field.value ? [field.value] : []}
                            onValueChange={({ value }) => {
                              // null also clears the member on update
                              field.onChange(value[0] ?? null);
                              field.onBlur();
                            }}
                            onInteractOutside={() => field.onBlur()}
                          />
                          <Field.HelperText>
                            Leave empty to make the coupon available to everyone
                          </Field.HelperText>
                          <Field.ErrorText>
                            {errors.memberId?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                    />
                  </FormInputGrid>

                  <FormInputGrid>
                    <Field.Root required invalid={!!errors.code}>
                      <Field.Label>Code</Field.Label>
                      <Input placeholder="e.g., ABC123" {...register("code")} />
                      <Field.HelperText>
                        Code will be generated if not provided
                      </Field.HelperText>
                      <Field.ErrorText>{errors.code?.message}</Field.ErrorText>
                    </Field.Root>

                    <Field.Root required invalid={!!errors.minOrderValue}>
                      <Field.Label>
                        Mininum order value
                        <Field.RequiredIndicator />
                      </Field.Label>
                      <Controller
                        control={control}
                        name={"minOrderValue"}
                        render={({ field }) => (
                          <NumberInput.Root
                            w={"full"}
                            name={field.name}
                            disabled={field.disabled}
                            value={
                              Number.isNaN(field.value)
                                ? ""
                                : field.value.toString()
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
                        {errors.minOrderValue?.message}
                      </Field.ErrorText>
                    </Field.Root>

                    <Field.Root required invalid={!!errors.usageLimit}>
                      <Field.Label>
                        Usage limit <Field.RequiredIndicator />
                      </Field.Label>
                      <Controller
                        control={control}
                        name={"usageLimit"}
                        render={({ field }) => (
                          <NumberInput.Root
                            w={"full"}
                            name={field.name}
                            disabled={field.disabled}
                            value={
                              Number.isNaN(field.value)
                                ? ""
                                : field.value.toString()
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
                        {errors.usageLimit?.message}
                      </Field.ErrorText>
                    </Field.Root>

                    <Field.Root required invalid={!!errors.discountValue}>
                      <Field.Label>
                        Discount value <Field.RequiredIndicator />
                      </Field.Label>
                      <Controller
                        control={control}
                        name={"discountValue"}
                        render={({ field }) => (
                          <NumberInput.Root
                            w={"full"}
                            name={field.name}
                            disabled={field.disabled}
                            value={
                              Number.isNaN(field.value)
                                ? ""
                                : field.value.toString()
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
                        {errors.discountValue?.message}
                      </Field.ErrorText>
                    </Field.Root>

                    <Field.Root required invalid={!!errors.discountType}>
                      <Field.Label>
                        Discount type <Field.RequiredIndicator />
                      </Field.Label>
                      <Controller
                        control={control}
                        name={"discountType"}
                        render={({ field }) => (
                          <Select.Root
                            name={field.name}
                            value={[field.value]}
                            onValueChange={({ value }) => {
                              field.onChange(value[0]);
                              field.onBlur();
                            }}
                            onInteractOutside={() => field.onBlur()}
                            collection={discountTypeCollection}
                          >
                            <Select.HiddenSelect />
                            <Select.Control>
                              <Select.Trigger>
                                <Select.ValueText
                                  placeholder={"Select discountType"}
                                />
                              </Select.Trigger>
                              <Select.IndicatorGroup>
                                <Select.Indicator />
                              </Select.IndicatorGroup>
                            </Select.Control>
                            <Portal>
                              <Select.Positioner>
                                <Select.Content>
                                  {discountTypeCollection.items.map(
                                    (discountType) => (
                                      <Select.Item
                                        item={discountType}
                                        key={discountType.value}
                                      >
                                        {discountType.label}
                                        <Select.ItemIndicator />
                                      </Select.Item>
                                    ),
                                  )}
                                </Select.Content>
                              </Select.Positioner>
                            </Portal>
                          </Select.Root>
                        )}
                      />
                      <Field.ErrorText>
                        {errors.discountType?.message}
                      </Field.ErrorText>
                    </Field.Root>

                    <Controller
                      control={control}
                      name="isActive"
                      render={({ field }) => (
                        <Field.Root
                          invalid={!!errors.isActive}
                          disabled={field.disabled}
                        >
                          <Field.Label>
                            Coupon Active <Field.RequiredIndicator />
                          </Field.Label>
                          <Checkbox.Root
                            py={2}
                            gap={"4"}
                            alignItems={"flex-start"}
                            checked={field.value}
                            onCheckedChange={({ checked }) =>
                              field.onChange(checked)
                            }
                          >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control />
                            <Checkbox.Label>Active</Checkbox.Label>
                          </Checkbox.Root>
                          <Field.ErrorText>
                            {errors.isActive?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                    />

                    <Controller
                      control={control}
                      name="startsAt"
                      render={({ field }) => (
                        <Field.Root invalid={!!errors.startsAt}>
                          <DatePicker.Root
                            value={field.value ? [parseDate(field.value)] : []}
                            onValueChange={(e) => {
                              field.onChange(e.value[0]?.toString() ?? "");
                              field.onBlur();
                            }}
                            invalid={!!errors.startsAt}
                          >
                            <DatePicker.Label>Start date</DatePicker.Label>
                            <DatePicker.Control>
                              <DatePicker.Input
                                placeholder="Select date"
                                onBlur={field.onBlur}
                              />
                              <DatePicker.IndicatorGroup>
                                <DatePicker.Trigger>
                                  <LuCalendar />
                                </DatePicker.Trigger>
                              </DatePicker.IndicatorGroup>
                            </DatePicker.Control>
                            <Portal>
                              <DatePicker.Positioner>
                                <DatePicker.Content>
                                  <DatePicker.View view="day">
                                    <DatePicker.Header />
                                    <DatePicker.DayTable />
                                  </DatePicker.View>
                                  <DatePicker.View view="month">
                                    <DatePicker.Header />
                                    <DatePicker.MonthTable />
                                  </DatePicker.View>
                                  <DatePicker.View view="year">
                                    <DatePicker.Header />
                                    <DatePicker.YearTable />
                                  </DatePicker.View>
                                </DatePicker.Content>
                              </DatePicker.Positioner>
                            </Portal>
                          </DatePicker.Root>
                          <Field.ErrorText>
                            {errors.startsAt?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                    />

                    <Controller
                      control={control}
                      name="endsAt"
                      render={({ field }) => (
                        <Field.Root invalid={!!errors.endsAt}>
                          <DatePicker.Root
                            value={field.value ? [parseDate(field.value)] : []}
                            onValueChange={(e) => {
                              field.onChange(e.value[0]?.toString() ?? "");
                              field.onBlur();
                            }}
                            invalid={!!errors.endsAt}
                          >
                            <DatePicker.Label>End date</DatePicker.Label>
                            <DatePicker.Control>
                              <DatePicker.Input
                                placeholder="Select date"
                                onBlur={field.onBlur}
                              />
                              <DatePicker.IndicatorGroup>
                                <DatePicker.Trigger>
                                  <LuCalendar />
                                </DatePicker.Trigger>
                              </DatePicker.IndicatorGroup>
                            </DatePicker.Control>
                            <Portal>
                              <DatePicker.Positioner>
                                <DatePicker.Content>
                                  <DatePicker.View view="day">
                                    <DatePicker.Header />
                                    <DatePicker.DayTable />
                                  </DatePicker.View>
                                  <DatePicker.View view="month">
                                    <DatePicker.Header />
                                    <DatePicker.MonthTable />
                                  </DatePicker.View>
                                  <DatePicker.View view="year">
                                    <DatePicker.Header />
                                    <DatePicker.YearTable />
                                  </DatePicker.View>
                                </DatePicker.Content>
                              </DatePicker.Positioner>
                            </Portal>
                          </DatePicker.Root>
                          <Field.ErrorText>
                            {errors.endsAt?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                    />
                  </FormInputGrid>
                </Fieldset.Content>

                <Button
                  onClick={onSubmit}
                  variant={"outline"}
                  alignSelf={"flex-start"}
                  disabled={!isValid || isSubmitting || isMutating}
                  loading={isSubmitting || isMutating}
                >
                  {coupon ? "Update" : "Submit"}
                </Button>
              </FormFieldset>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
});

export const CouponForm = () => {
  return (
    <FormButton
      onClick={() => {
        couponDialog.open("coupon-form", {});
      }}
    >
      <LuPlus />
      New Coupon
    </FormButton>
  );
};

export const EditCouponButton = ({ coupon }: Required<Props>) => (
  <EditIconButton
    aria-label="Edit coupon"
    onClick={() => couponDialog.open(`coupon-form-${coupon.id}`, { coupon })}
  />
);

export const CouponFormViewport = couponDialog.Viewport;
