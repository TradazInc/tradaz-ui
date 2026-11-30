import {
  defaultRoles,
  OrgResource,
  orgStatements,
  resources,
} from "@/lib/organizationAc";
import { getRoles } from "@/server/role";
import { z } from "zod";

// Get All
export type GetAllRolesOutputData = Awaited<ReturnType<typeof getRoles>>;
export type GetRoleOutputData = GetAllRolesOutputData[number];

// Create
export const CreateRoleInputSchema = z.object({
  role: z
    .string({ error: "role name is required" })
    .trim()
    .min(2, { error: "role name must be at least 2 characters long" })
    .max(50, { error: "role name must be at most 50 characters long" })
    .regex(/^[a-z0-9-]+$/, {
      error: "use lowercase letters, numbers and hyphens only",
    })
    .refine((name) => !defaultRoles.some(({ role }) => role === name), {
      error: "this name is reserved for a default role",
    }),

  permission: z
    .partialRecord(z.enum(resources), z.string().array())
    .superRefine((permission, ctx) => {
      let selected = 0;

      for (const [resource, actions] of Object.entries(permission)) {
        const allowed: readonly string[] =
          orgStatements[resource as OrgResource];
        for (const action of actions ?? []) {
          if (!allowed.includes(action)) {
            ctx.addIssue({
              code: "custom",
              path: [resource],
              message: `"${action}" is not a valid ${resource} permission`,
            });
          }
        }
        selected += actions?.length ?? 0;
      }

      if (selected === 0) {
        ctx.addIssue({
          code: "custom",
          message: "select at least one permission",
        });
      }
    }),
});
export type CreateRoleInputData = z.infer<typeof CreateRoleInputSchema>;

// Update (only permissions change, role name is the same)
export const UpdateRoleInputSchema = CreateRoleInputSchema.pick({
  permission: true,
});
export type UpdateRoleInputData = z.infer<typeof UpdateRoleInputSchema>;

export const emptyRole: CreateRoleInputData = { role: "", permission: {} };

export const formRole = (role: GetRoleOutputData): CreateRoleInputData => ({
  role: role.role,
  // keep only resources the permission picker knows about
  permission: Object.fromEntries(
    Object.entries(role.permission ?? {}).filter(([resource]) =>
      (resources as readonly string[]).includes(resource),
    ),
  ),
});
