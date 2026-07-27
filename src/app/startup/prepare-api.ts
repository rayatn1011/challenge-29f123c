import type { Environment } from "@/shared/config";

function createMemoryStorage(): Storage {
  const values = new Map<string, string>();

  return {
    get length() {
      return values.size;
    },
    clear() {
      values.clear();
    },
    getItem(key) {
      return values.get(key) ?? null;
    },
    key(index) {
      return [...values.keys()][index] ?? null;
    },
    removeItem(key) {
      values.delete(key);
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

function ensureMockRuntimeStorage() {
  try {
    window.localStorage.getItem("__challenge_mock_storage_probe__");
  } catch {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: createMemoryStorage(),
    });
  }
}

function isLocalTestRuntime() {
  return (
    import.meta.env.DEV ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "localhost"
  );
}

export async function prepareApi({ apiMode }: Environment) {
  if (apiMode === "remote") {
    return;
  }

  // MSW initializes its browser cookie store while this module is loading.
  ensureMockRuntimeStorage();
  const [{ createProductHandlers }, { imagePassthroughHandler, worker }] = await Promise.all([
    import("@/pages/product-management/index.mock"),
    import("@/shared/mocks"),
  ]);

  worker.use(
    imagePassthroughHandler,
    ...createProductHandlers({
      enableReset: isLocalTestRuntime(),
    }),
  );
  await worker.start({
    onUnhandledRequest: "error",
  });
}
