"use client";

import { toaster } from "@/components/ui/toaster";
import { useCart, useUpdateCart } from "@/hooks/cart";
import { usePosCheckout, useWebCheckout } from "@/hooks/checkout";
import {
  emptyCart,
  formCart,
  GetCartOutputData,
  UpdateCartInputData,
  UpdateCartInputSchema,
} from "@/schema/cart";
import { computePath } from "@/utilities/computePath";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Box,
  Button,
  ButtonGroup,
  Spacer,
  Steps,
  Text,
  useSteps,
  UseStepsReturn,
} from "@chakra-ui/react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter } from "next/navigation";
import React from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import {
  LuCheck,
  LuClipboardList,
  LuCreditCard,
  LuShoppingCart,
} from "react-icons/lu";
import CartDataStep from "./CartDataStep";
import CartItemTable from "./CartItemTable";
import CartSummaryStep from "./CartSummaryStep";

interface Props {
  initialCart: Promise<GetCartOutputData>;
  cartId: string;
  businessId: string | undefined;
  storeId: string | undefined;
}

const ITEM_STEP = 0;
const DATA_STEP = 1;

const CartCheckoutForm = (props: Props) => {
  const { initialCart, businessId, storeId, cartId } = props;
  const {
    data: cart,
    error,
    isLoading,
    mutate: mutateCart,
  } = useCart(cartId, businessId, storeId, { fallbackData: initialCart });
  const updateCart = useUpdateCart(businessId, storeId);
  const webCheckout = useWebCheckout(businessId, storeId);
  const posCheckout = usePosCheckout(businessId, storeId);
  const { push } = useRouter();

  const form = useForm<UpdateCartInputData>({
    resolver: standardSchemaResolver(UpdateCartInputSchema),
    defaultValues: cart ? formCart(cart) : emptyCart,
    mode: "onBlur",
  });
  const { isDirty, isSubmitting, isValid } = form.formState;

  const steps = useSteps({
    count: stepsData.length,
    linear: true,
    isStepValid: (index) => stepsData[index]?.isValid(ctx) ?? true,
    onStepInvalid: ({ step }) => {
      if (step === DATA_STEP) {
        form.trigger(undefined, { shouldFocus: true });
        return;
      }
      const message = stepsData[step]?.invalidMessage;
      if (message) toaster.error(message);
    },
  });
  const ctx: StepContext = { form, cart, steps, props };
  const isLastStep = steps.value === steps.count - 1;

  // Checkout charges the saved cart, so guard on saved data, not form values.
  const canCheckout =
    !!cart?.cartItems.length &&
    !!(cart.paymentConfigId || cart.terminalConfigId) &&
    !isDirty;

  const onSave = form.handleSubmit(async (cartData) => {
    if (!cart) return;
    if (!isDirty) return steps.goToNextStep();

    const promise = toaster.promise(
      updateCart.trigger({ id: cart.id, data: cartData }),
      {
        loading: { title: "Updating cart...", description: "Please wait" },
        success: {
          title: "Update successful",
          description: "Cart has been updated",
        },
        error: errorToastOptions,
      },
    );
    if (!promise) return;
    try {
      await promise.unwrap();
      const updated = await mutateCart();
      if (updated) form.reset(formCart(updated));
      steps.goToNextStep();
    } catch {} // Error displayed by toaster
  });

  const onCheckout = async () => {
    if (!cart) return;

    if (cart.paymentConfigId) {
      const promise = toaster.promise(webCheckout.trigger({ id: cart.id }), {
        loading: {
          title: "Initializing Web checkout...",
          description: "Please wait",
        },
        success: {
          title: "Checkout successful",
          description: "Order has been created",
        },
        error: errorToastOptions,
      });
      if (!promise) return;
      try {
        const session = await promise.unwrap();
        push(session.url);
      } catch {} // Error displayed by toaster
    } else if (cart.terminalConfigId) {
      const promise = toaster.promise(posCheckout.trigger({ id: cart.id }), {
        loading: {
          title: "Initializing POS checkout...",
          description: "Please wait",
        },
        success: {
          title: "Checkout successful",
          description: "Order has been created",
        },
        error: errorToastOptions,
      });
      if (!promise) return;
      try {
        await promise.unwrap();
        push(`${computePath(businessId, storeId)}/sales`);
      } catch {} // Error displayed by toaster
    }
  };

  const isSaving = isSubmitting || updateCart.isMutating;
  const isCheckingOut = webCheckout.isMutating || posCheckout.isMutating;

  return (
    <Steps.RootProvider
      value={steps}
      size={"sm"}
      w={"full"}
      mx={"auto"}
      px={{ base: 4, md: 0 }}
      maxW={{ base: "full", md: "2xl", xl: "4xl" }}
    >
      <Steps.List my={1}>
        {stepsData.map((step, index) => (
          <Steps.Item key={index} index={index}>
            <Steps.Trigger>
              <Steps.Indicator>
                <Steps.Status incomplete={step.icon} complete={<LuCheck />} />
              </Steps.Indicator>
              <Box>
                <Steps.Title>{step.title}</Steps.Title>
                <Steps.Description hideBelow={"md"}>
                  {step.description}
                </Steps.Description>
              </Box>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
        ))}
      </Steps.List>

      {error && (
        <Box w={"full"}>
          <Button
            w={"full"}
            variant={"subtle"}
            loading={isLoading}
            disabled={isLoading}
            onClick={() => mutateCart()}
          >
            Click to retry
          </Button>
          <Text>Cart unavailable. Retry to continue.</Text>
        </Box>
      )}

      {stepsData.map((step, index) => (
        <Steps.Content key={index} index={index} w={"full"}>
          {step.render(ctx)}
        </Steps.Content>
      ))}

      <ButtonGroup size={"sm"} variant={"outline"} w={"full"}>
        <Steps.PrevTrigger asChild>
          <Button disabled={!steps.hasPrevStep || isSaving || isCheckingOut}>
            Back
          </Button>
        </Steps.PrevTrigger>
        <Spacer />
        {isLastStep ? (
          <Button
            variant={"solid"}
            onClick={onCheckout}
            disabled={!canCheckout || isCheckingOut}
            loading={isCheckingOut}
          >
            Checkout
          </Button>
        ) : steps.value === DATA_STEP ? (
          <Button
            variant={"solid"}
            onClick={onSave}
            disabled={!isValid || isSaving}
            loading={isSaving}
          >
            {isDirty ? "Save & continue" : "Next"}
          </Button>
        ) : (
          <Steps.NextTrigger asChild>
            <Button variant={"solid"}>Next</Button>
          </Steps.NextTrigger>
        )}
      </ButtonGroup>
    </Steps.RootProvider>
  );
};

export default CartCheckoutForm;

interface StepContext {
  form: UseFormReturn<UpdateCartInputData>;
  cart: GetCartOutputData | undefined;
  steps: UseStepsReturn;
  props: Props;
}

interface StepData {
  icon: React.ReactNode;
  title: string;
  description: string;
  isValid(ctx: StepContext): boolean;
  invalidMessage?: { title: string; description: string };
  render(ctx: StepContext): React.ReactNode;
}

const stepsData: StepData[] = [
  {
    icon: <LuShoppingCart />,
    title: "Cart items",
    description: "Add products to the cart.",
    isValid: ({ cart }) => !!cart?.cartItems.length,
    invalidMessage: {
      title: "Cart is empty",
      description: "Add at least one product to continue",
    },
    render: ({ props }) => <CartItemTable {...props} />,
  },
  {
    icon: <LuClipboardList />,
    title: "Cart information",
    description: "Payment method and discounts.",
    isValid: ({ form }) =>
      UpdateCartInputSchema.safeParse(form.getValues()).success,
    render: ({ form, props }) => (
      <CartDataStep
        form={form}
        businessId={props.businessId}
        storeId={props.storeId}
      />
    ),
  },
  {
    icon: <LuCreditCard />,
    title: "Checkout",
    description: "Review and charge.",
    isValid: () => true,
    render: ({ cart, form, steps, props }) =>
      cart && (
        <CartSummaryStep
          cart={cart}
          businessId={props.businessId}
          storeId={props.storeId}
          hasUnsavedChanges={form.formState.isDirty}
          onEditItems={() => steps.setStep(ITEM_STEP)}
          onEditData={() => steps.setStep(DATA_STEP)}
        />
      ),
  },
];
