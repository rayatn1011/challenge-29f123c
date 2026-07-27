import { http, passthrough } from "msw";
import { setupWorker } from "msw/browser";

export const worker = setupWorker();

export const imagePassthroughHandler = http.get(
  ({ request }) => request.headers.get("accept")?.includes("image/") ?? false,
  () => passthrough(),
);
