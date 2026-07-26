export const productTableColumnLabels = {
  selection: "選取",
  product: "商品",
  category: "分類",
  price: "價格",
  stock: "庫存",
  sales: "銷量",
  status: "商品狀態",
  actions: "操作",
} as const;

export const productTableColumnLabelsInOrder = Object.values(productTableColumnLabels);
