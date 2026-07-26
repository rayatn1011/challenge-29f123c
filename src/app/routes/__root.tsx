import { HeadContent, Outlet, createRootRoute } from "@tanstack/react-router";

import { ChallengeShell } from "@/widgets/challenge-shell";

import { RouteNotFound } from "../routing/route-lifecycle";

function RootLayout() {
  return (
    <>
      <HeadContent />
      <ChallengeShell>
        <Outlet />
      </ChallengeShell>
    </>
  );
}

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: RouteNotFound,
});
