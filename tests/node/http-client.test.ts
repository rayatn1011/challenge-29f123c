import { describe, expect, test } from "vitest";

import { HttpError, http } from "@/shared/api";

describe("http", () => {
  test("normalizes unsuccessful responses for module consumers", async () => {
    let fetchCalls = 0;
    let requestedUrl = "";
    const fetch: typeof globalThis.fetch = async (input) => {
      fetchCalls += 1;
      requestedUrl = new Request(input).url;

      return new Response(null, { status: 503 });
    };

    const request = http.get("unavailable", {
      baseUrl: "https://challenge.test",
      fetch,
      retry: 0,
    });

    await expect(request).rejects.toMatchObject({
      name: "HttpError",
      kind: "http",
      status: 503,
      message: "HTTP request failed with status 503.",
    });
    await expect(request).rejects.toBeInstanceOf(HttpError);
    expect(fetchCalls).toBe(1);
    expect(requestedUrl).toBe("https://challenge.test/api/unavailable");
  });

  test("normalizes network failures for module consumers", async () => {
    const request = http.get("unavailable", {
      baseUrl: "https://challenge.test",
      fetch: async () => {
        throw new TypeError("offline");
      },
      retry: 0,
    });

    await expect(request).rejects.toMatchObject({
      name: "HttpError",
      kind: "network",
      status: null,
      message: "HTTP request could not reach the server.",
    });
  });
});
