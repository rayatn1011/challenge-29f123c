import { QueryClient } from "@tanstack/react-query";

export function createQueryClient() {
  if (import.meta.env.MODE === "test") {
    return new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
  }

  return new QueryClient();
}
