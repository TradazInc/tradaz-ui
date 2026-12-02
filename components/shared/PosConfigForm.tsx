"use client";

import { PasswordInput } from "@/components/ui/password-input";
import { toaster } from "@/components/ui/toaster";
import {
  useAddPosConfig,
  useRemoveTerminalConfig,
  useUpdatePosConfig,
} from "@/hooks/posConfig";
import { Gateway } from "@/schema/enums";
import {
  BasePosConfigInputData,
  CreatePosConfigInputSchema,
  createPosConfigUpdateSchema,
  emptyPosConfig,
  emptyTerminalConfig,
  formPosConfig,
  GetPosConfigOutputData,
  hasPosCredentials,
} from "@/schema/posConfig";
import {
  PosCredentialsData,
  PosCredentialsSchemaMap,
} from "@/schema/posCredentials";
import { deleteRow } from "@/utilities/deleteRow";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Button,
  createListCollection,
  createOverlay,
  Dialog,
  Field,
  Fieldset,
  Input,
  Portal,
  Select,
  Stack,
} from "@chakra-ui/react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import { EditIconButton } from "./EditIconButton";
import FormButton from "./FormButton";
import FormInputGrid from "./FormInputGrid";

interface Props {
  posConfig?: GetPosConfigOutputData;
}

export const posConfigDialog = createOverlay<Props>(
  ({ posConfig, ...props }) => {
    const { businessId, storeId } = useParams<{
      businessId?: string;
      storeId?: string;
    }>();
    const add = useAddPosConfig(businessId, storeId);
    const update = useUpdatePosConfig(businessId, storeId);
    const removeTerminal = useRemoveTerminalConfig(businessId, storeId);
    const isMutating =
      add.isMutating || update.isMutating || removeTerminal.isMutating;

    // editing starts with blank credentials, which keep the saved ones
    const schema = useMemo(
      () =>
        posConfig
          ? createPosConfigUpdateSchema(posConfig.gateway)
          : CreatePosConfigInputSchema,
      [posConfig],
    );

    const gatewayCollection = useMemo(
      () =>
        createListCollection({
          items: [
            { label: "Moniepoint", value: Gateway.moniepoint },
            { label: "Opay", value: Gateway.opay },
          ],
        }),
      [],
    );

    const {
      control,
      register,
      getValues,
      clearErrors,
      handleSubmit,
      formState: { errors, isSubmitting, isValid },
    } = useForm<BasePosConfigInputData>({
      resolver: standardSchemaResolver(schema),
      defaultValues: posConfig ? formPosConfig(posConfig) : emptyPosConfig,
      mode: "onBlur",
    });

    const gateway = useWatch({ control, name: "gateway" });

    // Only the selected gateway's credential fields are shown
    const hasField = (name: keyof PosCredentialsData) =>
      !!gateway && !!PosCredentialsSchemaMap[gateway]?.shape[name];

    // When editing, show the saved (masked) credential of the saved gateway
    const placeholder = (name: keyof PosCredentialsData, example: string) =>
      (gateway === posConfig?.gateway && posConfig?.credentials[name]) ||
      example;

    const registerCredential = (name: keyof PosCredentialsData) =>
      register(`credentials.${name}`, {
        setValueAs: (value) => value || undefined, // blanks aren't sent
        shouldUnregister: true, // hidden gateway fields aren't sent
      });

    const { fields, append, remove } = useFieldArray({
      control,
      name: "terminalConfigs",
    });

    const removeTerminalRow = async (index: number) => {
      try {
        await deleteRow(
          getValues(`terminalConfigs.${index}.id`),
          (id) => removeTerminal.trigger(id),
          "terminal",
        );
        remove(index);
      } catch {} // Error displayed by toaster
    };

    const save = (data: BasePosConfigInputData) => {
      if (!posConfig) return add.trigger(data);

      // gateway and credentials are only sent together, when new ones were entered
      return update.trigger({
        id: posConfig.id,
        data: hasPosCredentials(data.credentials)
          ? data
          : { terminalConfigs: data.terminalConfigs },
      });
    };

    const onSubmit = handleSubmit(async (posConfigData) => {
      const promise = toaster.promise(save(posConfigData), {
        loading: {
          title: posConfig
            ? "Updating pos config..."
            : "Creating pos config...",
          description: "Please wait",
        },
        success: (result) => ({
          title: posConfig ? "Update successful" : "Creation successful",
          description: `${result.gateway} pos config has been ${posConfig ? "updated" : "created"}`,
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
                    <Fieldset.Legend>Pos config details</Fieldset.Legend>
                    <Fieldset.HelperText>
                      {posConfig
                        ? "Leave the credentials blank to keep the saved ones."
                        : "Please provide the pos config details below."}
                    </Fieldset.HelperText>
                  </Stack>

                  <Fieldset.Content>
                    <FormInputGrid>
                      <Field.Root required invalid={!!errors.gateway}>
                        <Field.Label>
                          Gateway <Field.RequiredIndicator />
                        </Field.Label>
                        <Controller
                          control={control}
                          name={"gateway"}
                          render={({ field }) => (
                            <Select.Root
                              name={field.name}
                              disabled={field.disabled}
                              value={field.value ? [field.value] : []}
                              onValueChange={({ value }) => {
                                field.onChange(value[0]);
                                field.onBlur();
                                clearErrors("credentials"); // fields may now be disabled
                              }}
                              onInteractOutside={() => field.onBlur()}
                              collection={gatewayCollection}
                            >
                              <Select.HiddenSelect />
                              <Select.Control>
                                <Select.Trigger>
                                  <Select.ValueText
                                    placeholder={"Select gateway"}
                                  />
                                </Select.Trigger>
                                <Select.IndicatorGroup>
                                  <Select.Indicator />
                                </Select.IndicatorGroup>
                              </Select.Control>
                              <Portal>
                                <Select.Positioner>
                                  <Select.Content>
                                    {gatewayCollection.items.map((gateway) => (
                                      <Select.Item
                                        item={gateway}
                                        key={gateway.value}
                                      >
                                        {gateway.label}
                                        <Select.ItemIndicator />
                                      </Select.Item>
                                    ))}
                                  </Select.Content>
                                </Select.Positioner>
                              </Portal>
                            </Select.Root>
                          )}
                        />
                        <Field.ErrorText>
                          {errors.gateway?.message}
                        </Field.ErrorText>
                      </Field.Root>

                      <Field.Root
                        required={!posConfig}
                        disabled={!gateway}
                        invalid={!!errors.credentials?.apiKey}
                      >
                        <Field.Label>
                          API key <Field.RequiredIndicator />
                        </Field.Label>
                        <PasswordInput
                          placeholder={placeholder(
                            "apiKey",
                            "e.g., sk_live_xxxxxxxx",
                          )}
                          {...registerCredential("apiKey")}
                        />
                        <Field.HelperText>
                          Gateway calls this the API key. Kept secret.
                        </Field.HelperText>
                        <Field.ErrorText>
                          {errors.credentials?.apiKey?.message}
                        </Field.ErrorText>
                      </Field.Root>

                      {hasField("headMerchantId") && (
                        <Field.Root
                          required={!posConfig}
                          invalid={!!errors.credentials?.headMerchantId}
                        >
                          <Field.Label>
                            Head merchant ID <Field.RequiredIndicator />
                          </Field.Label>
                          <Input
                            placeholder={placeholder(
                              "headMerchantId",
                              "e.g., 256612345678901",
                            )}
                            {...registerCredential("headMerchantId")}
                          />
                          <Field.HelperText>
                            Gateway head office merchant
                          </Field.HelperText>
                          <Field.ErrorText>
                            {errors.credentials?.headMerchantId?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                      {hasField("merchantId") && (
                        <Field.Root invalid={!!errors.credentials?.merchantId}>
                          <Field.Label>Branch merchant ID</Field.Label>
                          <Input
                            placeholder={placeholder(
                              "merchantId",
                              "e.g., 256612345678902",
                            )}
                            {...registerCredential("merchantId")}
                          />
                          <Field.HelperText>
                            Defaults to the head merchant ID
                          </Field.HelperText>
                          <Field.ErrorText>
                            {errors.credentials?.merchantId?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                      {hasField("merchantPrivateKey") && (
                        <Field.Root
                          required={!posConfig}
                          invalid={!!errors.credentials?.merchantPrivateKey}
                        >
                          <Field.Label>
                            Merchant private key <Field.RequiredIndicator />
                          </Field.Label>
                          <PasswordInput
                            placeholder="e.g., MIIEvQIBADANBgkqhkiG9w0BAQEFAASC..."
                            {...registerCredential("merchantPrivateKey")}
                          />
                          <Field.HelperText>
                            Signs requests sent to Gateway. Kept secret.
                          </Field.HelperText>
                          <Field.ErrorText>
                            {errors.credentials?.merchantPrivateKey?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                      {hasField("gatewayPublicKey") && (
                        <Field.Root
                          required={!posConfig}
                          invalid={!!errors.credentials?.gatewayPublicKey}
                        >
                          <Field.Label>
                            Gateway public key <Field.RequiredIndicator />
                          </Field.Label>
                          <Input
                            placeholder="e.g., MIIBIjANBgkqhkiG9w0BAQEFAAOC..."
                            {...registerCredential("gatewayPublicKey")}
                          />
                          <Field.HelperText>
                            Verifies responses from Gateway
                          </Field.HelperText>
                          <Field.ErrorText>
                            {errors.credentials?.gatewayPublicKey?.message}
                          </Field.ErrorText>
                        </Field.Root>
                      )}
                    </FormInputGrid>

                    {hasField("subSceneEnum") && (
                      <Field.Root
                        required={!posConfig}
                        invalid={!!errors.credentials?.subSceneEnum}
                      >
                        <Field.Label>
                          Sub scene <Field.RequiredIndicator />
                        </Field.Label>
                        <Input
                          placeholder="e.g., FASHION_ACCESSORIES"
                          {...registerCredential("subSceneEnum")}
                        />
                        <Field.HelperText>
                          Gateway sub scene assigned to your account
                        </Field.HelperText>
                        <Field.ErrorText>
                          {errors.credentials?.subSceneEnum?.message}
                        </Field.ErrorText>
                      </Field.Root>
                    )}
                  </Fieldset.Content>

                  <Fieldset.Root
                    invalid={!!errors.terminalConfigs?.root?.message}
                  >
                    <Fieldset.Legend>Terminals</Fieldset.Legend>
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
                          invalid={!!errors?.terminalConfigs?.[index]?.name}
                        >
                          <Field.Label>
                            Name <Field.RequiredIndicator />
                          </Field.Label>
                          <Input
                            placeholder="e.g., Counter 1"
                            {...register(`terminalConfigs.${index}.name`)}
                          />
                          <Field.ErrorText>
                            {errors?.terminalConfigs?.[index]?.name?.message}
                          </Field.ErrorText>
                        </Field.Root>

                        <Field.Root
                          required
                          invalid={
                            !!errors?.terminalConfigs?.[index]?.serialNumber
                          }
                        >
                          <Field.Label>
                            Serial number <Field.RequiredIndicator />
                          </Field.Label>
                          <Input
                            placeholder="e.g., 2059FT00123"
                            {...register(
                              `terminalConfigs.${index}.serialNumber`,
                            )}
                          />
                          <Field.ErrorText>
                            {
                              errors?.terminalConfigs?.[index]?.serialNumber
                                ?.message
                            }
                          </Field.ErrorText>
                        </Field.Root>

                        <DeleteIconButton
                          size="sm"
                          type="button"
                          variant="subtle"
                          aria-label="Remove terminal"
                          // a saved pos config keeps at least one terminal
                          disabled={
                            removeTerminal.isMutating ||
                            (!!posConfig && fields.length === 1)
                          }
                          onClick={() => removeTerminalRow(index)}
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

                    <Fieldset.ErrorText>
                      {errors.terminalConfigs?.root?.message}
                    </Fieldset.ErrorText>
                  </Fieldset.Root>

                  <Button
                    onClick={onSubmit}
                    variant={"outline"}
                    alignSelf={"flex-start"}
                    disabled={!isValid || isSubmitting || isMutating}
                    loading={isSubmitting || isMutating}
                  >
                    {posConfig ? "Update" : "Submit"}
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

export const PosConfigForm = () => {
  return (
    <FormButton
      onClick={() => {
        posConfigDialog.open("pos-config-form", {});
      }}
    >
      <LuPlus />
      Add POS config
    </FormButton>
  );
};

export const EditPosConfigButton = ({ posConfig }: Required<Props>) => (
  <EditIconButton
    aria-label="Edit pos config"
    onClick={() =>
      posConfigDialog.open(`pos-config-form-${posConfig.id}`, { posConfig })
    }
  />
);

export const PosConfigFormViewport = posConfigDialog.Viewport;
