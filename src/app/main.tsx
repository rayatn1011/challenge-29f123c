import { RouterProvider, createRouter } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { parseEnvironment } from "@/shared/config";

import { ApplicationProviders } from "./composition/application-providers";
import { routeTree } from "./routeTree.gen";
import { RouteError, RoutePending } from "./routing/route-lifecycle";
import { prepareApi } from "./startup/prepare-api";
import { sanitizeStoredThemePreference } from "./theme/theme-preference";

import "./styles/global.css";

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultPendingComponent: RoutePending,
  defaultErrorComponent: RouteError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

async function startApplication() {
  const environment = parseEnvironment({
    VITE_API_MODE: import.meta.env.VITE_API_MODE,
  });
  const rootElement = document.getElementById("root");

  if (rootElement === null) {
    throw new Error("找不到 application root element。");
  }

  try {
    sanitizeStoredThemePreference(window.localStorage);
  } catch {
    // next-themes safely falls back to the system preference when storage is unavailable.
  }

  await prepareApi(environment);

  createRoot(rootElement).render(
    <StrictMode>
      <ApplicationProviders>
        <RouterProvider router={router} />
      </ApplicationProviders>
    </StrictMode>,
  );
}

void startApplication().catch((error: unknown) => {
  throw error;
});
