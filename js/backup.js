// Backup files: building one, and checking one before it replaces anything.
import { COLLECTIONS, isRecord } from "./store.js";

const APP = "my-2027-life-planner";
const FORMAT = 1;

/** A backup file cannot be used. The message is written for the person reading it. */
export class BackupError extends Error {
  name = "BackupError";
}

export function buildBackup(store, date = new Date()) {
  return JSON.stringify({ app: APP, format: FORMAT, savedAt: date.toISOString(), records: store.snapshot(), damaged: store.damaged() });
}

/** Read a backup file's text. Returns its records, or throws a BackupError. */
export function readBackup(text) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    throw new BackupError("This file isn't a planner backup, or it is incomplete.");
  }
  if (file?.app !== APP) throw new BackupError("This file isn't a planner backup.");
  if (file.format !== FORMAT) throw new BackupError("This backup was made by a newer version of the planner. Update the planner first.");

  const records = file.records;
  const known = records && typeof records === "object" && Object.keys(records).every(name => COLLECTIONS.includes(name));
  const complete = known && Number.isFinite(Date.parse(file.savedAt)) && COLLECTIONS.every(name => {
    const items = records[name];
    return Array.isArray(items) && items.every(isRecord) && new Set(items.map(item => item.id)).size === items.length;
  });
  if (!complete) throw new BackupError("Part of this backup is damaged, so it was not used. Your planner has not changed.");
  return { records, savedAt: new Date(file.savedAt), count: countItems(records) };
}

/** How many things a person would say they have: no settings, nothing deleted. */
export function countItems(records) {
  return COLLECTIONS.filter(name => name !== "settings").reduce((sum, name) => sum + records[name].filter(item => item.deletedAt === null).length, 0);
}
