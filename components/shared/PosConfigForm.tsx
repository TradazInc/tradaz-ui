"use client";

import { toaster } from "@/components/ui/toaster";
import {
  useAddPosConfig,
  useRemoveTerminalConfig,
  useUpdatePosConfig,
} from "@/hooks/posConfig";
import { Gateway } from "@/schema/enums";
import {
  CreatePosConfigInputSchema,
  emptyPosConfig,
  formPosConfig,
  GetPosConfigOutputData,
  PosConfigFormData,
  UpdatePosConfigInputSchema,
} from "@/schema/posConfig";
import { emptyCredentials, PosGateway } from "@/schema/posCredentials";
import { deleteRow } from "@/utilities/deleteRow";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Button,
  createListCollection,
  createOverlay,
  Dialog,
  Field,
  Fieldset,
  Portal,
  Select,
  Stack,
} from "@chakra-ui/react";
import { useLens } from "@hookform/lenses";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { LuPlus } from "react-icons/lu";
import { z } from "zod";
import { EditIconButton } from "./EditIconButton";
import FormButton from "./FormButton";
import FormInputGrid from "./FormInputGrid";
import {
  MoniepointCredentialFields,
  OpayCredentialFields,
} from "./PosCredentialFields";
import { TerminalFields } from "./PosTerminalFields";

interface Props {
  posConfig?: GetPosConfigOutputData;
}

const gatewayCollection = createListCollection<{
  label: string;
  value: PosGateway;
}>({
  items: [
    { label: "Moniepoint", value: Gateway.moniepoint },
    { label: "Opay", value: Gateway.opay },
  ],
});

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

    // editing allows no gateway, which keeps the saved gateway and credentials;
    // create validates the same form values but requires a gateway
    const schema: z.ZodType<PosConfigFormData, PosConfigFormData> = posConfig
      ? UpdatePosConfigInputSchema
      : CreatePosConfigInputSchema;

    const {
      control,
      getValues,
      setValue,
      clearErrors,
      handleSubmit,
      formState: { errors, isSubmitting, isValid },
    } = useForm<PosConfigFormData>({
      resolver: standardSchemaResolver(schema),
      defaultValues: posConfig ? formPosConfig(posConfig) : emptyPosConfig,
      mode: "onBlur",
    });

    const lens = useLens({ control });
    const gateway = useWatch({ control, name: "gateway" });

    // The api only returns masked credentials: show them for the saved gateway
    const saved =
      posConfig && gateway === posConfig.gateway ? posConfig.credentials : {};

    const removeTerminalRow = async (index: number) => {
      try {
        await deleteRow(
          getValues(`terminalConfigs.${index}.id`),
          (id) => removeTerminal.trigger(id),
          "terminal",
        );
        return true;
      } catch {
        return false; // Error displayed by toaster
      }
    };

    const save = async (data: PosConfigFormData) => {
      if (posConfig) return update.trigger({ id: posConfig.id, data });
      if (!data.gateway) throw new Error("select a gateway"); // create schema requires one
      return add.trigger(data);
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
                        ? "Select a gateway only to replace the saved credentials."
                        : "Please provide the pos config details below."}
                    </Fieldset.HelperText>
                  </Stack>

                  <Fieldset.Content>
                    <FormInputGrid>
                      <Field.Root
                        required={!posConfig}
                        invalid={!!errors.gateway}
                      >
                        <Field.Label>
                          Gateway <Field.RequiredIndicator />
                        </Field.Label>
                        <Controller
                          {...lens.focus("gateway").interop()}
                          render={({ field }) => (
                            <Select.Root
                              name={field.name}
                              disabled={field.disabled}
                              value={field.value ? [field.value] : []}
                              onValueChange={({ value }) => {
                                const next = value[0] as PosGateway | undefined;
                                field.onChange(next);
                                // the new gateway starts with blank credentials
                                if (next)
                                  setValue("credentials", {
                                    ...emptyCredentials[next],
                                  });
                                clearErrors("credentials");
                                field.onBlur();
                              }}
                              onInteractOutside={() => field.onBlur()}
                              collection={gatewayCollection}
                            >
                              <Select.HiddenSelect />
                              <Select.Control>
                                <Select.Trigger>
                                  <Select.ValueText
                                    placeholder={
                                      posConfig
                                        ? `Keep ${posConfig.gateway}`
                                        : "Select gateway"
                                    }
                                  />
                                </Select.Trigger>
                                <Select.IndicatorGroup>
                                  {posConfig && <Select.ClearTrigger />}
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

                      {gateway === Gateway.moniepoint && (
                        <MoniepointCredentialFields
                          saved={saved}
                          lens={lens
                            .narrow("gateway", Gateway.moniepoint)
                            .focus("credentials")}
                        />
                      )}
                      {gateway === Gateway.opay && (
                        <OpayCredentialFields
                          saved={saved}
                          lens={lens
                            .narrow("gateway", Gateway.opay)
                            .focus("credentials")}
                        />
                      )}
                    </FormInputGrid>
                  </Fieldset.Content>

                  <TerminalFields
                    lens={lens.focus("terminalConfigs")}
                    error={errors.terminalConfigs?.root?.message}
                    // a saved pos config keeps at least one terminal
                    keepOne={!!posConfig}
                    isRemoving={removeTerminal.isMutating}
                    onRemove={removeTerminalRow}
                  />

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
