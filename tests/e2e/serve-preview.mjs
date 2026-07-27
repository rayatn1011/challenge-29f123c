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

const e2eImagePlugin = {
  name: "e2e-image",
  configurePreviewServer(server) {
    server.middlewares.use("/__e2e__/missing-image", (request, response, next) => {
      if (request.method !== "GET") {
        next();
        return;
      }

      response.statusCode = 404;
      response.end();
    });

    server.middlewares.use("/__e2e__/image", (request, response, next) => {
      if (request.method !== "GET") {
        next();
        return;
      }

      response.statusCode = 200;
      response.setHeader("Content-Type", "image/svg+xml");
      response.end(
        '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1"/></svg>',
      );
    });
  },
};

await build({
  build: {
    outDir,
  },
});

const server = await preview({
  build: {
    outDir,
  },
  plugins: [e2eImagePlugin],
  preview: {
    host: "127.0.0.1",
    port,
    strictPort: true,
  },
});

server.printUrls();
