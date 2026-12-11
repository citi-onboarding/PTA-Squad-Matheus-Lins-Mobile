const KEY = "distrilux.alert-cache";

export const alertCache = {
  get: async () => {
    try {
      return globalThis.sessionStorage?.getItem(KEY) ?? null;
    } catch {
      return null;
    }
  },
  set: async (value: string) => {
    globalThis.sessionStorage?.setItem(KEY, value);
  },
  delete: async () => {
    globalThis.sessionStorage?.removeItem(KEY);
  },
};
