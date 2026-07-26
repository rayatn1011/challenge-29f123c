import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";

import {
  ProductManagementPage,
  productSearchSchema,
  type ProductSearchParams,
} from "@/pages/product-management";
import { challengeRegistry, formatChallengeDocumentTitle } from "@/shared/config";

export const Route = createFileRoute("/challenges/product-management")({
  component: ProductManagementRoute,
  head: () => ({
    meta: [{ title: formatChallengeDocumentTitle(challengeRegistry[0].title) }],
  }),
  validateSearch: productSearchSchema,
});

function ProductManagementRoute() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const handleSearchChange = useCallback(
    (nextSearch: ProductSearchParams, options?: { replace?: boolean }) => {
      void navigate({
        search: nextSearch,
        ...(options?.replace === undefined ? {} : { replace: options.replace }),
      });
    },
    [navigate],
  );

  return <ProductManagementPage search={search} onSearchChange={handleSearchChange} />;
}
