import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";

import {
  calculationScenarioSearchSchema,
  CartDiscountPage,
  isCalculationScenarioSearchCanonical,
  toCalculationScenarioCase,
  toCalculationScenarioId,
  type CalculationScenarioId,
} from "@/pages/cart-discount";
import { challengeRegistry, formatChallengeDocumentTitle } from "@/shared/config";

export const Route = createFileRoute("/challenges/cart-discount")({
  component: CartDiscountRoute,
  head: () => ({
    meta: [{ title: formatChallengeDocumentTitle(challengeRegistry[1].title) }],
  }),
  validateSearch: calculationScenarioSearchSchema,
});

function CartDiscountRoute() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const router = useRouter();

  useEffect(() => {
    if (!isCalculationScenarioSearchCanonical(window.location.search, search)) {
      router.history.replace(
        `${window.location.pathname}?case=${search.case}${window.location.hash}`,
      );
    }
  }, [router, search]);

  const handleScenarioChange = useCallback(
    (scenarioId: CalculationScenarioId) => {
      void navigate({
        search: { case: toCalculationScenarioCase(scenarioId) },
      });
    },
    [navigate],
  );

  return (
    <CartDiscountPage
      scenarioId={toCalculationScenarioId(search.case)}
      onScenarioChange={handleScenarioChange}
    />
  );
}
