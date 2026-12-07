/**
 * Design D9 — the app talks only to the backend configured in
 * `EXPO_PUBLIC_API_URL` (RN-14); there is no demo fallback.
 */

function loadEnv() {
  let loaded: typeof import("../env") | undefined;
  jest.isolateModules(() => {
    loaded = jest.requireActual("../env");
  });
  return loaded!.env;
}

describe("env", () => {
  const original = process.env.EXPO_PUBLIC_API_URL;

  afterEach(() => {
    process.env.EXPO_PUBLIC_API_URL = original;
  });

  it("uses the configured API base URL", () => {
    process.env.EXPO_PUBLIC_API_URL = "http://10.0.2.2:3001";

    expect(loadEnv().apiBaseUrl).toBe("http://10.0.2.2:3001");
  });

  it("fails when the API base URL is missing", () => {
    delete process.env.EXPO_PUBLIC_API_URL;

    expect(() => loadEnv()).toThrow(
      "Missing required environment variable: EXPO_PUBLIC_API_URL",
    );
  });
});
