import { expect, test } from "vitest";

import { challengeUiCopy, formatChallengeDocumentTitle } from "@/shared/config";

test("shared Challenge copy exposes the submission name and document-title format", () => {
  expect(challengeUiCopy.challengeName).toBe("Challenge 29f123c");
  expect(formatChallengeDocumentTitle("總覽")).toBe("總覽 | Challenge 29f123c");
});
