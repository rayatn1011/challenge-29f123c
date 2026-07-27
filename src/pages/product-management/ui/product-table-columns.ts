export const productTableColumnLabels = {
  selection: "",
  product: "商品",
  category: "分類",
  price: "價格",
  stock: "庫存",
  sales: "銷量",
  status: "商品狀態",
  actions: "操作",
} as const;

export const productTableColumnKeys = [
  "selection",
  "product",
  "category",
  "price",
  "stock",
  "sales",
  "status",
  "actions",
] as const satisfies readonly (keyof typeof productTableColumnLabels)[];

export type ProductTableColumnKey = (typeof productTableColumnKeys)[number];

export const productTableColumnLabelsInOrder = productTableColumnKeys.map(
  (column) => productTableColumnLabels[column],
);

export const productTableColumnWidths = {
  selection: "3rem",
  product: "17.5rem",
  category: "7rem",
  price: "7rem",
  stock: "7rem",
  sales: "6rem",
  status: "7rem",
  actions: "5.5rem",
} satisfies Record<ProductTableColumnKey, string>;
