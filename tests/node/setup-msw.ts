import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";

import { productHandlers } from "@/pages/product-management/index.mock";

export const server = setupServer(...productHandlers);

beforeAll(() => {
  server.listen({
    onUnhandledRequest: "error",
  });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
