// A stand-in for Local Storage. `limit` is the number of characters it can hold.
export class FakeStorage {
  items = new Map();
  limit = Infinity;
  writeError = null; // set to an error name to make every write fail

  constructor(entries = {}) {
    for (const [key, text] of Object.entries(entries)) this.items.set(key, text);
  }

  get length() { return this.items.size; }
  key(index) { return [...this.items.keys()][index] ?? null; }
  getItem(key) { return this.items.get(key) ?? null; }
  removeItem(key) { this.items.delete(key); }

  setItem(key, value) {
    const text = String(value);
    const others = [...this.items].filter(([name]) => name !== key);
    const size = others.reduce((sum, [name, held]) => sum + name.length + held.length, key.length + text.length);
    if (this.writeError || size > this.limit) {
      throw Object.assign(new Error("write refused"), { name: this.writeError ?? "QuotaExceededError" });
    }
    this.items.set(key, text);
  }

  get used() { return [...this.items].reduce((sum, [name, held]) => sum + name.length + held.length, 0); }
  contents() { return Object.fromEntries([...this.items].sort()); }
}
