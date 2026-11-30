import type { DefaultValues } from "react-hook-form";
import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";
import { Gateway } from "./enums";
import {
  PosCredentialsData,
  PosCredentialsSchema,
  PosCredentialsSchemaMap,
} from "./posCredentials";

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

// Checks credentials against the selected gateway's schema
const refinePosCredentials = (
  gateway: Gateway,
  credentials: PosCredentialsData,
  ctx: z.RefinementCtx,
) => {
  const schema = PosCredentialsSchemaMap[gateway];
  if (!schema)
    return ctx.addIssue({
      code: "custom",
      path: ["gateway"],
      message: `${gateway} does not support pos`,
    });

  const result = schema.safeParse(credentials);
  for (const issue of result.error?.issues ?? [])
    ctx.addIssue({
      code: "custom",
      message: issue.message,
      path: ["credentials", ...issue.path],
    });
};

// terminals keep their id so the api updates them instead of creating new ones
export const CreateTerminalConfigInputSchema = z.object({
  id: z.cuid2().optional(),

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

const BasePosConfigInputSchema = z
  .object({
    gateway: z.enum([Gateway.opay, Gateway.moniepoint], {
      error: "select a gateway",
    }),
    credentials: PosCredentialsSchema,
    terminalConfigs: z
      .array(CreateTerminalConfigInputSchema)
      .min(1, { error: "add at least one terminal" }),
  })
  .extend({
    terminalConfigs: z
      .array(CreateTerminalConfigInputSchema)
      .min(1, { error: "add at least one terminal" }),
  });
export type PosConfigFormData = z.input<typeof BasePosConfigInputSchema>;

// Create
export const CreatePosConfigInputSchema = BasePosConfigInputSchema.superRefine(
  (posConfig, ctx) =>
    refinePosCredentials(posConfig.gateway, posConfig.credentials, ctx),
);
export type CreatePosConfigInputData = z.input<
  typeof CreatePosConfigInputSchema
>;
export const CreatePosConfigOutputSchema = GetPosConfigOutputSchema;

// Update
// The api only returns masked credentials, so they start blank when editing:
// blank keeps the saved ones, and a new gateway needs new credentials
export const hasPosCredentials = (credentials?: PosCredentialsData) =>
  Object.values(credentials ?? {}).some(Boolean);

export const createPosConfigUpdateSchema = (savedGateway: Gateway) =>
  BasePosConfigInputSchema.superRefine(({ gateway, credentials }, ctx) => {
    if (hasPosCredentials(credentials) || gateway !== savedGateway)
      refinePosCredentials(gateway, credentials, ctx);
  });

export const UpdatePosConfigInputSchema = createPosConfigUpdateSchema(
  Gateway.moniepoint,
).or(createPosConfigUpdateSchema(Gateway.opay));
export type UpdatePosConfigInputData = z.input<
  typeof UpdatePosConfigInputSchema
>;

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

// No gateway by default, so every credential field starts disabled
export const emptyPosConfig: DefaultValues<CreatePosConfigInputData> = {
  credentials: {}, // blank credentials stay undefined, so they aren't sent
  terminalConfigs: [emptyTerminalConfig],
};

export const formPosConfig = (
  posConfig: GetPosConfigOutputData,
): DefaultValues<PosConfigFormData> => ({
  // pos configs are only created for pos gateways
  gateway: posConfig.gateway as PosConfigFormData["gateway"],
  credentials: {},
  terminalConfigs: posConfig.terminalConfigs.map((terminal) => ({
    id: terminal.id,
    name: terminal.name ?? "",
    serialNumber: terminal.serialNumber,
  })),
});
