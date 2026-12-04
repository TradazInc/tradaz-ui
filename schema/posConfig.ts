import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";
import { Gateway } from "./enums";
import {
  MoniepointPosCredentialsSchema,
  OpayPosCredentialsSchema,
} from "./posCredentials";

// Base Schemas
const terminalConfigsShape = <T extends z.ZodType>(terminal: T) => ({
  terminalConfigs: z
    .array(terminal)
    .min(1, { error: "add at least one terminal" }),
});

const posGatewayVariants = <T extends z.ZodType>(terminal: T) =>
  [
    z.object({
      gateway: z.literal(Gateway.opay),
      credentials: OpayPosCredentialsSchema,
      ...terminalConfigsShape(terminal),
    }),
    z.object({
      gateway: z.literal(Gateway.moniepoint),
      credentials: MoniepointPosCredentialsSchema,
      ...terminalConfigsShape(terminal),
    }),
  ] as const;

// Get
const GetTerminalConfigOutputSchema = z.object({
  id: z.cuid2(),
  name: z.string().nullable(),
  serialNumber: z.string(),
  createdAt: z.iso.datetime(),
  posconfigId: z.cuid2(),
});

export const GetPosConfigOutputSchema = z.object({
  id: z.cuid2(),
  gateway: z.enum(Gateway),
  credentials: z.record(z.string(), z.string()),
  createdAt: z.iso.datetime(),
  teamId: z.cuid2(),
  terminalConfigs: z.array(GetTerminalConfigOutputSchema),
});
export type GetPosConfigOutputData = z.infer<typeof GetPosConfigOutputSchema>;

// Get All
export const GetAllPosConfigQuerySchema = z.object({
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});

export const GetAllPosConfigOutputSchema = createFetchResponseSchema(
  GetPosConfigOutputSchema,
);
export type GetAllPosConfigOutputData = z.infer<
  typeof GetAllPosConfigOutputSchema
>;

// Create
export const CreateTerminalConfigInputSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .min(2, { error: "name must be at least 2 letters long" }),

  serialNumber: z
    .string({ error: "serial number is required" })
    .min(1, { error: "serial number is required" }),
});
export type CreateTerminalConfigInputData = z.input<
  typeof CreateTerminalConfigInputSchema
>;

export const CreatePosConfigInputSchema = z.discriminatedUnion(
  "gateway",
  posGatewayVariants(CreateTerminalConfigInputSchema),
  { error: "select a gateway" },
);
export type CreatePosConfigInputData = z.input<
  typeof CreatePosConfigInputSchema
>;
export const CreatePosConfigOutputSchema = GetPosConfigOutputSchema;

// Update
export const UpdateTerminalConfigInputSchema =
  CreateTerminalConfigInputSchema.extend({ id: z.cuid2().optional() });
export type UpdateTerminalConfigInputData = z.input<
  typeof UpdateTerminalConfigInputSchema
>;

export const UpdatePosConfigInputSchema = z.discriminatedUnion("gateway", [
  ...posGatewayVariants(UpdateTerminalConfigInputSchema),
  z.object({
    gateway: z.undefined(),
    ...terminalConfigsShape(UpdateTerminalConfigInputSchema),
  }),
]);
export type UpdatePosConfigInputData = z.input<
  typeof UpdatePosConfigInputSchema
>;
export type PosConfigFormData = UpdatePosConfigInputData;

export const UpdatePosConfigParamSchema = z.object({
  id: z.cuid2(),
});

export const UpdatePosConfigOutputSchema = GetPosConfigOutputSchema;

// Delete
export const DeletePosConfigParamSchema = z.object({
  id: z.cuid2(),
});
export type DeletePosConfigParamData = z.infer<
  typeof DeletePosConfigParamSchema
>;

export const DeleteTerminalConfigParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteTerminalConfigParamData = z.infer<
  typeof DeleteTerminalConfigParamSchema
>;

export const emptyTerminalConfig: CreateTerminalConfigInputData = {
  name: "",
  serialNumber: "",
};
export const emptyPosConfig: PosConfigFormData = {
  gateway: undefined,
  terminalConfigs: [emptyTerminalConfig],
};

export const formPosConfig = (
  posConfig: GetPosConfigOutputData,
): PosConfigFormData => ({
  gateway: undefined,
  terminalConfigs: posConfig.terminalConfigs.map((terminal) => ({
    id: terminal.id,
    name: terminal.name ?? "",
    serialNumber: terminal.serialNumber,
  })),
});
