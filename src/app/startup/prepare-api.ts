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

export async function prepareApi({ apiMode }: Environment) {
  if (apiMode === "remote") {
    return;
  }

  // MSW initializes its browser cookie store while this module is loading.
  ensureMockRuntimeStorage();
  const { worker } = await import("@/shared/mocks");

  await worker.start({
    onUnhandledRequest: "error",
  });
}
