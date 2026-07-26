import { z } from "zod";

import { productStatuses } from "./product";
import { isCategoryId } from "./product-fixtures";

function nonnegativeInteger(message: string) {
  return z
    .number({ error: message })
    .int("請輸入整數。")
    .nonnegative("請輸入大於或等於 0 的數值。");
}

export const productImageUrlSchema = z
  .string()
  .trim()
  .pipe(
    z.url({
      protocol: /^https?$/,
      error: "請輸入有效的 HTTP 或 HTTPS 圖片網址。",
    }),
  );

export const productFormSchema = z
  .strictObject({
    name: z.string().trim().min(1, "請輸入商品名稱。").max(100, "商品名稱不可超過 100 個字。"),
    description: z
      .string()
      .trim()
      .min(1, "請輸入商品描述。")
      .max(500, "商品描述不可超過 500 個字。"),
    categoryId: z
      .number({ error: "請選擇分類。" })
      .int()
      .refine(isCategoryId, "請選擇有效的分類。"),
    price: nonnegativeInteger("請輸入售價。"),
    originalPrice: z.number({ error: "請輸入有效的原價。" }).int("原價必須是整數。").optional(),
    primaryImageUrl: productImageUrlSchema,
    stock: nonnegativeInteger("請輸入庫存。"),
    lowStockThreshold: nonnegativeInteger("請輸入低庫存警示值。"),
    status: z.enum(productStatuses, { error: "請選擇商品狀態。" }),
  })
  .superRefine(({ originalPrice, price }, context) => {
    if (originalPrice !== undefined && originalPrice <= price) {
      context.addIssue({
        code: "custom",
        message: "原價必須高於售價。",
        path: ["originalPrice"],
      });
    }
  });

export type ProductFormValues = z.output<typeof productFormSchema>;
