import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { createQueryClient } from "@/shared/lib";
import { Toaster } from "@/shared/ui";

import { ThemeProvider } from "../theme/theme-provider";

const queryClient = createQueryClient();

export function ApplicationProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {children}
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
