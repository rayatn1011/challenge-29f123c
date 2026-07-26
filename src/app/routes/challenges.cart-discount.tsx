import { createFileRoute } from "@tanstack/react-router";

import { CartDiscountPage } from "@/pages/cart-discount";
import { challengeRegistry, formatChallengeDocumentTitle } from "@/shared/config";

export const Route = createFileRoute("/challenges/cart-discount")({
  component: CartDiscountPage,
  head: () => ({
    meta: [{ title: formatChallengeDocumentTitle(challengeRegistry[1].title) }],
  }),
});
