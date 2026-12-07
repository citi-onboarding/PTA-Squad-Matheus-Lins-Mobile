import { sessionToken } from "../session-token.web";

/**
 * MA-09 — on web the token lives only in the browser's per-tab session storage,
 * never in local storage (backend ADR 0005, task decision on web storage).
 * Static rendering runs without browser storage, so its absence is handled.
 */

function fakeStorage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: jest.fn((key: string) => items.get(key) ?? null),
    setItem: jest.fn(
      (key: string, value: string) => void items.set(key, value),
    ),
    removeItem: jest.fn((key: string) => void items.delete(key)),
  };
}

const globals = globalThis as unknown as {
  sessionStorage?: ReturnType<typeof fakeStorage>;
  localStorage?: ReturnType<typeof fakeStorage>;
};

describe("sessionToken on web (MA-09)", () => {
  let session: ReturnType<typeof fakeStorage>;
  let local: ReturnType<typeof fakeStorage>;

  beforeEach(() => {
    session = fakeStorage();
    local = fakeStorage();
    globals.sessionStorage = session;
    globals.localStorage = local;
  });

  afterEach(() => {
    delete globals.sessionStorage;
    delete globals.localStorage;
  });

  it("writes the token to session storage and not to local storage", async () => {
    await sessionToken.set("abc");

    expect([...session.items.values()]).toEqual(["abc"]);
    expect(local.setItem).not.toHaveBeenCalled();
  });

  it("reads and deletes the token", async () => {
    await sessionToken.set("abc");
    await expect(sessionToken.get()).resolves.toBe("abc");

    await sessionToken.delete();
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("treats missing session storage as no token", async () => {
    delete globals.sessionStorage;

    await expect(sessionToken.get()).resolves.toBeNull();
    await expect(sessionToken.set("abc")).resolves.toBeUndefined();
    await expect(sessionToken.delete()).resolves.toBeUndefined();
  });
});
