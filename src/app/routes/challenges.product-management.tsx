import { createFileRoute } from "@tanstack/react-router";

import { ProductManagementPage } from "@/pages/product-management";
import { challengeRegistry, formatChallengeDocumentTitle } from "@/shared/config";

export const Route = createFileRoute("/challenges/product-management")({
  component: ProductManagementPage,
  head: () => ({
    meta: [{ title: formatChallengeDocumentTitle(challengeRegistry[0].title) }],
  }),
});
