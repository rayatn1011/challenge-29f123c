import { z } from "zod";

import { productStatuses } from "./product";
import { isCategoryId } from "./product-fixtures";

const nonnegativeInteger = z.number().int().nonnegative();

export const productFormSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(500),
    categoryId: z.number().int().refine(isCategoryId, "Category does not exist."),
    price: nonnegativeInteger,
    originalPrice: z.number().int().optional(),
    primaryImageUrl: z
      .string()
      .trim()
      .pipe(z.url({ protocol: /^https?$/ })),
    stock: nonnegativeInteger,
    lowStockThreshold: nonnegativeInteger,
    status: z.enum(productStatuses),
  })
  .superRefine(({ originalPrice, price }, context) => {
    if (originalPrice !== undefined && originalPrice <= price) {
      context.addIssue({
        code: "custom",
        message: "Original Price must be higher than the current price.",
        path: ["originalPrice"],
      });
    }
  });

export type ProductFormValues = z.output<typeof productFormSchema>;
