import { z } from "zod";
import { DiscountType } from "./enums";
import { createFetchResponseSchema } from "../utilities/fetchResponse";

// Get
export const GetCouponParamSchema = z.object({
  id: z.cuid2(),
});

export const GetCouponOutputSchema = z.object({
  id: z.cuid2(),
  name: z.string(),
  code: z.string(),
  discountValue: z.number(),
  discountType: z.enum(DiscountType),
  usageLimit: z.number(),
  usageCount: z.number(),
  minOrderValue: z.number(),
  isActive: z.boolean(),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  organizationId: z.string(),
  memberId: z.cuid2().nullable(),
});
export type GetCouponOutputData = z.infer<typeof GetCouponOutputSchema>;

// Get All
export const GetAllCouponQuerySchema = z.object({
  couponSearch: z.string().optional(),
  code: z.string().optional(),
  discountType: z.enum(DiscountType).optional(),
  isActive: z.boolean().optional(),
  organizationId: z.cuid2().optional(),
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});

export const GetAllCouponOutputSchema = createFetchResponseSchema(
  z.object({
    id: z.cuid2(),
    name: z.string(),
    code: z.string(),
    discountType: z.enum(DiscountType),
    minOrderValue: z.number(),
    usageCount: z.number(),
    usageLimit: z.number(),
    discountValue: z.number(),
    isActive: z.boolean(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    memberId: z.cuid2().nullable(),
    member: z
      .object({
        id: z.cuid2(),
        role: z.string(),
        createdAt: z.iso.datetime(),
        userId: z.cuid2(),
        user: z.object({
          id: z.cuid2(),
          name: z.string(),
          email: z.string(),
          image: z.string().nullable(),
        }),
      })
      .nullable(),
  }),
);
export type GetAllCouponOutputData = z.infer<typeof GetAllCouponOutputSchema>;
export type GetAllCouponOutputItemData = GetAllCouponOutputData["data"][number];

// Create
// Kept unrefined so the update schema below can be derived with .partial()
const CouponInputBaseSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .min(3, { error: "name must be at least 3 letters long" }),

  // an empty string means "not provided", so the server generates the code
  code: z
    .union([
      z.literal(""),
      z
        .string({ error: "code is required" })
        .min(3, { error: "code must be at least 3 characters long" })
        .regex(/^[A-Za-z0-9-]+$/, {
          error: "code can only contain letters, numbers and hyphens",
        }),
    ])
    .transform((code) => (code.length > 0 ? code.toUpperCase() : undefined))
    .optional(),

  discountType: z.enum(DiscountType, { error: "select a discount type" }),

  discountValue: z
    .number({ error: "discount value is required" })
    .positive({ error: "discount value cannot be negative or zero" }),

  usageLimit: z
    .int({ error: "usage limit is required" })
    .nonnegative({ error: "usage limit cannot be negative" }),

  minOrderValue: z
    .number({ error: "minimum order value is required" })
    .nonnegative({ error: "minimum order value cannot be negative" }),

  isActive: z.boolean({ error: "select a status" }).default(true),

  startsAt: z.iso.date({ error: "start date is required" }),

  endsAt: z.iso.date({ error: "end date is required" }),

  // null removes the coupon's member on update
  memberId: z.cuid2().nullable().optional(),
});

export const CreateCouponInputSchema = CouponInputBaseSchema.superRefine(
  (coupon, ctx) => {
    if (
      coupon.discountType === DiscountType.percentage &&
      coupon.discountValue > 100
    )
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "discount can't exceed 100%",
      });

    if (coupon.endsAt <= coupon.startsAt)
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "end date must be after the start date",
      });
  },
);
export type CreateCouponInputData = z.input<typeof CreateCouponInputSchema>;
export const CreateCouponOutputSchema = GetCouponOutputSchema;

// Update
export const UpdateCouponParamSchema = z.object({
  id: z.cuid2(),
});

export const UpdateCouponInputSchema =
  CouponInputBaseSchema.partial().superRefine((coupon, ctx) => {
    if (
      coupon.discountType === DiscountType.percentage &&
      coupon.discountValue !== undefined &&
      coupon.discountValue > 100
    )
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "discount can't exceed 100%",
      });

    if (coupon.startsAt && coupon.endsAt && coupon.endsAt <= coupon.startsAt)
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "end date must be after the start date",
      });
  });
export type UpdateCouponInputData = z.input<typeof UpdateCouponInputSchema>;
export const UpdateCouponOutputSchema = GetCouponOutputSchema;

// Delete
export const DeleteCouponParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteCouponParamData = z.infer<typeof DeleteCouponParamSchema>;

export const emptyCoupon: CreateCouponInputData = {
  discountType: DiscountType.percentage,
  name: "",
  code: "",
  discountValue: 0,
  usageLimit: 0,
  minOrderValue: 0,
  isActive: true,
  startsAt: "",
  endsAt: "",
  memberId: undefined,
};

export const formCoupon = (
  coupon: GetAllCouponOutputItemData,
): CreateCouponInputData => ({
  name: coupon.name,
  code: coupon.code,
  discountType: coupon.discountType,
  discountValue: coupon.discountValue,
  usageLimit: coupon.usageLimit,
  minOrderValue: coupon.minOrderValue,
  isActive: coupon.isActive,
  // the api sends ISO datetimes, the date pickers use YYYY-MM-DD
  startsAt: coupon.startsAt.slice(0, 10),
  endsAt: coupon.endsAt.slice(0, 10),
  memberId: coupon.memberId,
});
