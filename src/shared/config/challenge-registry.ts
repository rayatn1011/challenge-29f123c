import { BadgePercent, PackageSearch, type LucideIcon } from "lucide-react";

type Challenge = {
  title: string;
  summary: string;
  route: `/challenges/${string}`;
  icon: LucideIcon;
};

export const challengeRegistry = [
  {
    title: "商品管理",
    summary: "建立可搜尋、篩選、排序與分頁的商品列表，並支援批次操作、編輯與刪除。",
    route: "/challenges/product-management",
    icon: PackageSearch,
  },
  {
    title: "購物車折扣",
    summary: "依滿額與商品分類套用不可疊加的最優惠折扣，計算最終金額並產出折扣明細。",
    route: "/challenges/cart-discount",
    icon: BadgePercent,
  },
] as const satisfies readonly Challenge[];
