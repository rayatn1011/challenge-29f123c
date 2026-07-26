interface PreviewScenario {
  readonly name: string;
  readonly port: number;
  readonly outDir: string;
  readonly apiMode: string | undefined;
}

export const previewScenarios = {
  defaultMock: {
    name: "default mock",
    port: 4173,
    outDir: "dist/e2e-default",
    apiMode: undefined,
  },
  explicitMock: {
    name: "explicit mock",
    port: 4174,
    outDir: "dist/e2e-mock",
    apiMode: "mock",
  },
  remote: {
    name: "remote",
    port: 4175,
    outDir: "dist/e2e-remote",
    apiMode: "remote",
  },
  invalid: {
    name: "invalid",
    port: 4176,
    outDir: "dist/e2e-invalid",
    apiMode: "invalid",
  },
} satisfies Record<string, PreviewScenario>;

export function getPreviewOrigin({ port }: Pick<PreviewScenario, "port">) {
  return `http://127.0.0.1:${port}`;
}
