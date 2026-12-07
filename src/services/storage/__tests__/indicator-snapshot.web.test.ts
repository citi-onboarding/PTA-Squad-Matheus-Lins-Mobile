import type { IndicatorSnapshot } from "..";
import { indicatorSnapshot } from "../indicator-snapshot.web";

/**
 * manager-home MH-07 and design D2 on web: the snapshot lives in the per-tab
 * session storage, like the session token, never in local storage. Static
 * rendering runs without browser storage, so its absence is handled.
 */

const SNAPSHOT: IndicatorSnapshot = {
  revenue: {
    totalCents: 1234567,
    variationCents: 123456,
    variationPercent: 11.1,
  },
  overdueCount: 7,
  risk: { high: 3, medium: 9 },
  fetchedAt: "2026-12-07T17:32:00.000Z",
};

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

describe("indicatorSnapshot on web (MH-07)", () => {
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

  it("stores the snapshot in session storage and not in local storage", async () => {
    await indicatorSnapshot.set(SNAPSHOT);

    expect(session.items.size).toBe(1);
    expect(local.setItem).not.toHaveBeenCalled();
    await expect(indicatorSnapshot.get()).resolves.toEqual(SNAPSHOT);
  });

  it("deletes the snapshot", async () => {
    await indicatorSnapshot.set(SNAPSHOT);

    await indicatorSnapshot.delete();

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("reads a value that is not JSON as no snapshot", async () => {
    await indicatorSnapshot.set(SNAPSHOT);
    const [key] = [...session.items.keys()];
    session.items.set(key ?? "", "{not json");

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("treats missing session storage as no snapshot", async () => {
    delete globals.sessionStorage;

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
    await expect(indicatorSnapshot.set(SNAPSHOT)).resolves.toBeUndefined();
    await expect(indicatorSnapshot.delete()).resolves.toBeUndefined();
  });
});
