import * as SecureStore from "expo-secure-store";

const KEY = "distrilux.alert-cache";
const CHUNK_SIZE = 450; // At most 1,800 UTF-8 bytes per value.
const MAX_CHUNKS = 128;

async function readIndex() {
  const index = await SecureStore.getItemAsync(KEY);
  return index === "a" || index === "b" ? index : null;
}

async function readCount(slot: string) {
  const count = Number(await SecureStore.getItemAsync(`${KEY}.${slot}`));
  return Number.isInteger(count) && count > 0 && count <= MAX_CHUNKS
    ? count
    : 0;
}

async function clearSlot(slot: string) {
  const count = await readCount(slot);
  for (let index = 0; index < count; index += 1) {
    await SecureStore.deleteItemAsync(`${KEY}.${slot}.${index}`);
  }
  await SecureStore.deleteItemAsync(`${KEY}.${slot}`);
}

let pending: Promise<unknown> = Promise.resolve();

function serialize<T>(operation: () => Promise<T>) {
  const result = pending.then(operation);
  pending = result.catch(() => undefined);
  return result;
}

export const alertCache = {
  get: () =>
    serialize(async () => {
      const slot = await readIndex();
      if (!slot) return null;
      const count = await readCount(slot);
      if (!count) return null;
      let value = "";
      for (let index = 0; index < count; index += 1) {
        const chunk = await SecureStore.getItemAsync(`${KEY}.${slot}.${index}`);
        if (chunk === null) return null;
        value += chunk;
      }
      return value;
    }).catch(() => null),
  set: (value: string) =>
    serialize(async () => {
      const characters = Array.from(value);
      const count = Math.ceil(characters.length / CHUNK_SIZE);
      if (!count || count > MAX_CHUNKS) return;
      const active = await readIndex();
      const slot = active === "a" ? "b" : "a";
      await clearSlot(slot);
      // Record the allocation before writing so deletion can clean up a partial write.
      await SecureStore.setItemAsync(`${KEY}.${slot}`, String(count));
      for (let index = 0; index < count; index += 1) {
        const offset = index * CHUNK_SIZE;
        const chunk = characters.slice(offset, offset + CHUNK_SIZE).join("");
        await SecureStore.setItemAsync(`${KEY}.${slot}.${index}`, chunk);
      }
      // Publish only after all chunks are durable.
      await SecureStore.setItemAsync(KEY, slot);
      if (active) await clearSlot(active);
    }),
  delete: () =>
    serialize(async () => {
      await SecureStore.deleteItemAsync(KEY);
      await Promise.all([clearSlot("a"), clearSlot("b")]);
    }),
};
