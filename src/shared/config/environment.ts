import { z } from "zod";

const environmentSchema = z
  .object({
    VITE_API_MODE: z.enum(["mock", "remote"]).default("mock"),
  })
  .transform(({ VITE_API_MODE }) => ({ apiMode: VITE_API_MODE }));

type EnvironmentInput = {
  readonly VITE_API_MODE?: unknown;
};

export type Environment = z.output<typeof environmentSchema>;

export function parseEnvironment(input: EnvironmentInput): Environment {
  const result = environmentSchema.safeParse(input);

  if (!result.success) {
    throw new Error(
      "Application configuration error: VITE_API_MODE must be either mock or remote.",
      { cause: result.error },
    );
  }

  return result.data;
}
