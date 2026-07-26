import { expect, test, vi } from "vitest";

import { createQueryClient } from "@/shared/lib";

test("the test QueryClient disables automatic query retries", () => {
  const queryClient = createQueryClient();
  const query = vi.fn().mockRejectedValue(new Error("unavailable"));

  return expect(
    queryClient.fetchQuery({
      queryKey: ["retry-contract"],
      queryFn: query,
    }),
  )
    .rejects.toThrow("unavailable")
    .then(() => {
      expect(query).toHaveBeenCalledOnce();
    });
});
