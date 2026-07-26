import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";

import { RouteError } from "@/app/routing/route-lifecycle";
import { ChallengeShell } from "@/widgets/challenge-shell";

function BrokenPage(): never {
  throw new Error("Deliberate route error for lifecycle verification.");
}

test("global route errors update the shared heading and document title", async () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const rootRoute = createRootRoute({
    component: () => (
      <ChallengeShell>
        <Outlet />
      </ChallengeShell>
    ),
  });
  const brokenRoute = createRoute({
    component: BrokenPage,
    getParentRoute: () => rootRoute,
    path: "/",
  });
  const router = createRouter({
    defaultErrorComponent: RouteError,
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: rootRoute.addChildren([brokenRoute]),
  });

  const screen = await render(<RouterProvider router={router} />);

  await expect.element(screen.getByRole("heading", { level: 1, name: "發生錯誤" })).toBeVisible();
  await expect.poll(() => document.title).toBe("發生錯誤 | Challenge 29f123c");

  consoleError.mockRestore();
  consoleWarn.mockRestore();
});
