import { describe, expect, test } from "vitest";

import { parseEnvironment } from "@/shared/config";

describe("parseEnvironment", () => {
  test("defaults the API mode to mock when it is not configured", () => {
    expect(parseEnvironment({})).toEqual({ apiMode: "mock" });
  });

  test.each(["mock", "remote"] as const)("accepts the %s API mode", (apiMode) => {
    expect(parseEnvironment({ VITE_API_MODE: apiMode })).toEqual({ apiMode });
  });

  test("rejects an unsupported API mode with a clear configuration error", () => {
    expect(() => parseEnvironment({ VITE_API_MODE: "staging" })).toThrowError(
      "Application configuration error: VITE_API_MODE must be either mock or remote.",
    );
  });
});
