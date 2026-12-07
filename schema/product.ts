import { MAX_FILES } from "@/data/constants";
import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";
import { SizeOutputSchema } from "./sizeType";
import { Gender, ProductStatus } from "./enums";

/* Output Schemas */
const ProductOutputBaseSchema = z.object({
  id: z.cuid2(),
  name: z.string(),
  brand: z.string().nullable(),
  gender: z.enum(Gender),
  description: z.string(),
  productStatus: z.enum(ProductStatus),
  discountPercentage: z.number(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  categoryId: z.cuid2(),
  sizeTypeId: z.cuid2().nullable(),
  organizationId: z.cuid2(),
  vendorId: z.cuid2().nullable(),
});

const ProductImageOutputSchema = z.object({
  id: z.cuid2(),
  url: z.url(),
  productId: z.string(),
});

const TeamOutputSchema = z.object({
  id: z.cuid2(),
  name: z.string(),
  address: z.string(),
  organizationId: z.cuid2(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime().nullable(),
});

const TeamVariationOutputSchema = z.object({
  id: z.cuid2(),
  quantity: z.number(),
  variationId: z.cuid2(),
  teamId: z.cuid2(),
});

// price is a Prisma Decimal, serialized as a string over JSON
const VariationOutputSchema = z.object({
  id: z.cuid2(),
  sku: z.string(),
  color: z.string(),
  price: z.coerce.number(),
  createdAt: z.iso.datetime(),
  productId: z.cuid2(),
  sizeId: z.cuid2().nullable(),
});

const VendorOutputSchema = z
  .object({ user: z.object({ name: z.string() }) })
  .nullable();

const ProductCountSchema = z.object({ variations: z.number() });

// Get Approved (public, approved products only)
export const GetApprovedProductParamSchema = z.object({
  id: z.cuid2(),
});

export const GetApprovedProductQuerySchema = z.object({
  organizationId: z.cuid2().optional(),
  organizationSlug: z.string().optional(),
});
export type GetApprovedProductQueryData = z.infer<
  typeof GetApprovedProductQuerySchema
>;

export const GetApprovedProductOutputSchema = ProductOutputBaseSchema.extend({
  images: z.array(ProductImageOutputSchema),
  variations: z.array(
    VariationOutputSchema.extend({
      teamVariations: z.array(TeamVariationOutputSchema),
      size: SizeOutputSchema.nullable(),
    }),
  ),
  category: z.object({ id: z.cuid2(), name: z.string() }),
  sizeType: z
    .object({ id: z.cuid2(), sizes: z.array(SizeOutputSchema) })
    .nullable(),
  _count: ProductCountSchema,
});
export type GetApprovedProductOutputData = z.infer<
  typeof GetApprovedProductOutputSchema
>;
export type GetApprovedProductVariationOutputData =
  GetApprovedProductOutputData["variations"][number];

// Get (business members, any status, with store and vendor details)
export const GetProductParamSchema = GetApprovedProductParamSchema;

export const GetProductOutputSchema = GetApprovedProductOutputSchema.extend({
  variations: z.array(
    VariationOutputSchema.extend({
      teamVariations: z.array(
        TeamVariationOutputSchema.extend({ team: TeamOutputSchema }),
      ),
      size: SizeOutputSchema.nullable(),
    }),
  ),
  vendor: VendorOutputSchema,
});
export type GetProductOutputData = z.infer<typeof GetProductOutputSchema>;
export type GetProductVariationOutputData =
  GetProductOutputData["variations"][number];

// Get All Approved (public, approved products only)
export const GetAllApprovedProductQuerySchema = z.object({
  productSearch: z.string().optional(),
  categoryId: z.cuid2().optional(),
  teamId: z.cuid2().optional(),
  organizationId: z.cuid2().optional(),
  organizationSlug: z.string().optional(),
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});

export const GetAllApprovedProductOutputSchema = createFetchResponseSchema(
  ProductOutputBaseSchema.pick({
    id: true,
    name: true,
    description: true,
    categoryId: true,
    createdAt: true,
    productStatus: true,
    brand: true,
  }).extend({
    images: z.array(ProductImageOutputSchema),
    variations: VariationOutputSchema.pick({
      id: true,
      sku: true,
      color: true,
      price: true,
    })
      .extend({
        size: z.object({ value: z.string() }).nullable(),
        teamVariations: TeamVariationOutputSchema.pick({
          quantity: true,
        }).array(),
      })
      .array(),
    vendor: VendorOutputSchema,
    _count: ProductCountSchema,
  }),
);
export type GetAllApprovedProductOutputData = z.infer<
  typeof GetAllApprovedProductOutputSchema
>;

// Get All (business members, any status; filter with productStatus)
export const GetAllProductQuerySchema = z.object({
  productSearch: z.string().optional(),
  categoryId: z.cuid2().optional(),
  productStatus: z.enum(ProductStatus).optional(),
  teamId: z.cuid2().optional(),
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});

export const GetAllProductOutputSchema = GetAllApprovedProductOutputSchema;
export type GetAllProductOutputData = z.infer<typeof GetAllProductOutputSchema>;
export type GetAllProductOutputItemData =
  GetAllProductOutputData["data"][number];
export type GetAllProductOutputVariationData =
  GetAllProductOutputData["data"][number]["variations"][number];

// Each branch can only hold one quantity per variation
const refineUniqueTeams = (
  teamVariations: { teamId: string }[],
  ctx: z.RefinementCtx,
) => {
  const seen = new Set<string>();

  teamVariations.forEach(({ teamId }, index) => {
    if (seen.has(teamId))
      ctx.addIssue({
        code: "custom",
        path: [index, "teamId"],
        message: "branch is already selected",
      });

    seen.add(teamId);
  });
};

// Create
// nested rows keep their id so the api updates them instead of creating new ones
export const CreateProductOutputSchema = ProductOutputBaseSchema.extend({
  variations: z.array(
    VariationOutputSchema.extend({
      teamVariations: z.array(TeamVariationOutputSchema),
    }),
  ),
});

const CreateTeamVariationInputSchema = z.object({
  id: z.cuid2().optional(),
  teamId: z.cuid2({ error: "select a team" }),
  quantity: z
    .int({ error: "quantity is required" })
    .nonnegative({ error: "quantity cannot be negative" }),
});

export type CreateTeamVariationInputData = z.infer<
  typeof CreateTeamVariationInputSchema
>;

const CreateVariationInputSchema = z.object({
  id: z.cuid2().optional(),

  color: z
    .string({ error: "color is required" })
    .regex(/^#[0-9a-fA-F]{6}$/, { error: "select a valid color" }),

  price: z
    .number({ error: "price is required" })
    .positive({ error: "price cannot be negative or zero" }),

  sizeId: z.cuid2({ error: "select a size" }).nullish(),

  teamVariations: z
    .array(CreateTeamVariationInputSchema)
    .min(1, { error: "add at least one team" })
    .superRefine(refineUniqueTeams),
});
export type CreateVariationInputData = z.infer<
  typeof CreateVariationInputSchema
>;

export const CreateProductInputSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .min(3, { error: "name must be at least 3 letters long" }),

  brand: z.string({ error: "brand is required" }).optional(),

  gender: z.enum(Gender, { error: "select a gender" }),

  description: z
    .string({ error: "description is required" })
    .min(2, { error: "description is required" }),

  discountPercentage: z
    .number({ error: "discount is required" })
    .nonnegative({ error: "discount cannot be negative" })
    .max(100, { error: "discount can't exceed 100%" }),

  categoryId: z.cuid2({ error: "select a product category" }),

  sizeTypeId: z.cuid2({ error: "select a size type" }).nullish(),

  variations: z
    .array(CreateVariationInputSchema)
    .min(1, { error: "add at least one variation" }),

  // the id is only used to delete removed images, the api matches images by url
  images: z
    .array(
      z.object({
        id: z.cuid2().optional(),
        url: z.url({ error: "enter a valid image url" }),
      }),
    )
    .min(1, { error: "add at least one image" })
    .max(MAX_FILES, { error: `at most ${MAX_FILES} images` }),
});
export type CreateProductInputData = z.infer<typeof CreateProductInputSchema>;

// Update
export const UpdateProductParamSchema = z.object({
  id: z.cuid2(),
});
export const UpdateProductInputSchema = CreateProductInputSchema.partial();
export type UpdateProductInputData = z.infer<typeof UpdateProductInputSchema>;
export const UpdateProductOutputSchema = ProductOutputBaseSchema;

// Update Status
export const UpdateProductStatusParamSchema = UpdateProductParamSchema;

export const UpdateProductStatusInputSchema = z.object({
  productStatus: z.enum(ProductStatus),
});
export type UpdateProductStatusInputData = z.infer<
  typeof UpdateProductStatusInputSchema
>;
export const UpdateProductStatusOutputSchema = ProductOutputBaseSchema;

// Delete (product, variation, team variation and image)
export const DeleteProductParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteProductParamData = z.infer<typeof DeleteProductParamSchema>;

export const DeleteVariationParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteVariationParamData = z.infer<
  typeof DeleteVariationParamSchema
>;
export const DeleteVariationOutputSchema = z.object({
  id: z.cuid2(),
  productId: z.cuid2(),
});

export const DeleteTeamVariationParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteTeamVariationParamData = z.infer<
  typeof DeleteTeamVariationParamSchema
>;
export const DeleteTeamVariationOutputSchema = z.object({
  id: z.cuid2(),
  productId: z.cuid2(),
});

export const DeleteProductImageInputSchema = z.array(z.cuid2()).nonempty();
export type DeleteProductImageInputData = z.infer<
  typeof DeleteProductImageInputSchema
>;
export const DeleteProductImageOutputSchema = z.object({
  count: z.number(),
  productId: z.cuid2(),
});

export const emptyProduct: CreateProductInputData = {
  name: "",
  brand: "",
  gender: Gender.unisex,
  description: "",
  discountPercentage: 0,
  categoryId: "",
  sizeTypeId: "",
  images: [],
  variations: [],
};

export const emptyVariation: CreateVariationInputData = {
  color: "#000000",
  price: 0,
  sizeId: "",
  teamVariations: [],
};

export const emptyTeamVariation: CreateTeamVariationInputData = {
  teamId: "",
  quantity: 0,
};

export function formProduct(
  product: GetProductOutputData,
): CreateProductInputData {
  return {
    name: product.name,
    brand: product.brand ?? undefined,
    gender: product.gender,
    description: product.description,
    discountPercentage: product.discountPercentage,
    images: product.images.map(({ id, url }) => ({ id, url })),
    categoryId: product.category.id,
    sizeTypeId: product.sizeType?.id ?? "",
    variations: product.variations.map((v) => ({
      id: v.id,
      color: v.color,
      price: v.price,
      // size is cleared when its Size row is deleted
      sizeId: v.size?.id ?? "",
      teamVariations: v.teamVariations.map((tv) => ({
        id: tv.id,
        teamId: tv.team.id,
        quantity: tv.quantity,
      })),
    })),
  };
}
