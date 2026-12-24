// The only code that reads or writes saved data.
// Each record is saved under its own key, "p27:<collection>:<id>". Two open tabs
// therefore never overwrite each other, and one damaged record cannot harm the rest.

export const COLLECTIONS = ["tasks", "habits", "entries", "goals", "milestones", "progress", "prayers", "events", "settings", "reviews"];

const PREFIX = "p27:";
const DAMAGED = "p27-damaged:";

/** Something could not be saved. `reason` is "full", "blocked" or "damaged". */
export class StoreError extends Error {
  constructor(reason, cause) {
    super(`Could not save: ${reason}`, { cause });
    this.name = "StoreError";
    this.reason = reason;
  }
}

/** Is this a record the store can trust? Used for saved data and for backup files. */
export function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    && typeof value.id === "string" && value.id !== ""
    && Number.isSafeInteger(value.updatedAt)
    && (value.deletedAt === null || Number.isSafeInteger(value.deletedAt));
}

function deepFreeze(value) {
  if (value && typeof value === "object") Object.values(Object.freeze(value)).forEach(deepFreeze);
  return value;
}

const keyOf = (collection, id) => `${PREFIX}${collection}:${id}`;

function parseKey(key) {
  if (!key?.startsWith(PREFIX)) return null;
  const rest = key.slice(PREFIX.length), split = rest.indexOf(":");
  const collection = rest.slice(0, split), id = rest.slice(split + 1);
  return COLLECTIONS.includes(collection) && id ? { collection, id } : null;
}

function parseRecord(text, id) {
  try {
    const value = JSON.parse(text);
    return isRecord(value) && value.id === id ? deepFreeze(value) : null;
  } catch {
    return null;
  }
}

/**
 * @param {Storage|null} storage  Local Storage, or null when the browser blocks it.
 */
export function createStore(storage, { now = Date.now, newId = () => crypto.randomUUID() } = {}) {
  const records = new Map(COLLECTIONS.map(name => [name, new Map()]));
  const stuck = new Set(); // damaged entries that could not be moved aside
  const listeners = new Set();

  const keysWith = prefix => Array.from({ length: storage?.length ?? 0 }, (_, i) => storage.key(i)).filter(key => key?.startsWith(prefix));
  const recordKeys = () => keysWith(PREFIX).filter(key => parseKey(key) && !stuck.has(key));
  const tell = () => listeners.forEach(listener => listener());

  function collection(name) {
    const found = records.get(name);
    if (!found) throw new TypeError(`Unknown collection: ${name}`);
    return found;
  }

  /** Keep a damaged entry safe under another name, so nothing can write over it. */
  function setAside(key, text) {
    try {
      storage.setItem(`${DAMAGED}${now()}:${key}`, text);
      storage.removeItem(key);
    } catch {
      stuck.add(key);
    }
  }

  function load(key) {
    const place = parseKey(key);
    if (!place) return;
    const items = collection(place.collection), text = storage.getItem(key);
    const record = text === null ? null : parseRecord(text, place.id);
    stuck.delete(key);
    if (record) return void items.set(place.id, record);
    items.delete(place.id);
    if (text !== null) setAside(key, text);
  }

  function loadAll() {
    records.forEach(items => items.clear());
    stuck.clear();
    keysWith(PREFIX).forEach(load);
  }

  function write(name, record) {
    if (!storage) throw new StoreError("blocked");
    const key = keyOf(name, record.id), text = JSON.stringify(record);
    if (stuck.has(key)) throw new StoreError("damaged");
    try {
      storage.setItem(key, text);
    } catch (cause) {
      throw new StoreError(cause?.name === "SecurityError" ? "blocked" : "full", cause);
    }
    // Remember exactly what was saved, only after it was saved.
    const saved = parseRecord(text, record.id);
    collection(name).set(record.id, saved);
    return saved;
  }

  /** Later than the record's last change, even if the device clock moved back. */
  const stampAfter = previous => Math.max(now(), (previous?.updatedAt ?? 0) + 1);

  loadAll();

  return {
    get blocked() { return !storage; },

    all: name => [...collection(name).values()].filter(record => record.deletedAt === null),

    get(name, id) {
      const record = collection(name).get(id);
      return record?.deletedAt === null ? record : undefined;
    },

    /** Add a record, or change some fields of an existing one. Returns what was saved. */
    put(name, fields) {
      const id = fields.id ?? newId(), previous = collection(name).get(id);
      if (typeof id !== "string" || id === "") throw new TypeError("A record id must be text");
      const base = previous?.deletedAt === null ? previous : {};
      const saved = write(name, { ...base, ...fields, id, updatedAt: stampAfter(previous), deletedAt: null });
      tell();
      return saved;
    },

    /** Delete a record. Only a small marker stays, so another device can learn about it. */
    remove(name, id) {
      const previous = collection(name).get(id);
      if (!previous || previous.deletedAt !== null) return;
      const at = stampAfter(previous);
      write(name, { id, updatedAt: at, deletedAt: at });
      tell();
    },

    /** Everything, including deletion markers, for a backup file. */
    snapshot: () => Object.fromEntries(COLLECTIONS.map(name => [name, [...collection(name).values()]])),

    /** Entries that could not be read, exactly as they were found. */
    damaged: () => [...keysWith(DAMAGED), ...stuck].map(key => ({ key, text: storage.getItem(key) })),

    /**
     * Replace everything with a checked backup. If it cannot be saved, nothing changes.
     * New records are written first and leftovers removed last, so a failure never leaves an empty planner.
     */
    replaceAll(next) {
      if (!storage) throw new StoreError("blocked");
      const before = new Map(recordKeys().map(key => [key, storage.getItem(key)])), written = new Set();
      try {
        for (const name of COLLECTIONS) {
          for (const record of next[name] ?? []) {
            write(name, record);
            written.add(keyOf(name, record.id));
          }
        }
        before.forEach((text, key) => { if (!written.has(key)) storage.removeItem(key); });
      } catch (error) {
        // Make all the room first: putting records back one by one could run out of space.
        written.forEach(key => storage.removeItem(key));
        written.forEach(key => { if (before.has(key)) storage.setItem(key, before.get(key)); });
        throw error;
      } finally {
        loadAll();
        tell();
      }
    },

    /** Another tab changed `key`, or cleared everything when `key` is null. */
    refresh(key) {
      if (key === null) loadAll();
      else if (parseKey(key)) load(key);
      else return;
      tell();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}

/** The browser's Local Storage, or null when it cannot be used. */
export function openStorage() {
  try {
    const probe = "p27-probe";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return localStorage;
  } catch (error) {
    // A full storage can still be read, and must never look like an empty planner.
    try { return localStorage.length ? localStorage : null; } catch { return null; }
  }
}
