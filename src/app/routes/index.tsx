import { createFileRoute } from "@tanstack/react-router";

import { ChallengeOverviewPage } from "@/pages/challenge-overview";
import { formatChallengeDocumentTitle } from "@/shared/config";

export const Route = createFileRoute("/")({
  component: ChallengeOverviewPage,
  head: () => ({
    meta: [{ title: formatChallengeDocumentTitle("總覽") }],
  }),
});
