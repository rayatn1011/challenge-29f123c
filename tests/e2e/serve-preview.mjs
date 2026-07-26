import process from "node:process";

import { build, preview } from "vite";

const [outDir, portValue, apiMode] = process.argv.slice(2);

if (outDir === undefined || portValue === undefined) {
  throw new Error("Production preview requires an output directory and port.");
}

if (apiMode === undefined) {
  delete process.env.VITE_API_MODE;
} else {
  process.env.VITE_API_MODE = apiMode;
}

const port = Number.parseInt(portValue, 10);

if (!Number.isSafeInteger(port)) {
  throw new Error(`Invalid production preview port: ${portValue}`);
}

await build({
  build: {
    outDir,
  },
});

const server = await preview({
  build: {
    outDir,
  },
  preview: {
    host: "127.0.0.1",
    port,
    strictPort: true,
  },
});

server.printUrls();
