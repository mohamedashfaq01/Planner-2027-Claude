// Pure rules: the same input always gives the same answer. Nothing here saves or draws.

/** A calendar date in local time, such as "2027-01-05". Never UTC, which can be a day off. */
export function localDate(date) {
  const pad = number => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The date some days later, or earlier when `days` is negative. */
export function addDays(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  return localDate(new Date(year, month - 1, day + days));
}

/** Whole days from one local date to another. Clock changes do not affect it. */
export function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00Z`) - Date.parse(`${from}T00:00Z`)) / 86_400_000);
}

/**
 * Should Home suggest saving a backup?
 * @param {string|undefined} lastBackup  the date of the last backup, or undefined if there has never been one
 * @param {string} today                 today's date, such as "2027-01-05"
 * @param {number} itemCount             how many tasks, habits and so on are saved
 */
export function isBackupDue(lastBackup, today, itemCount) {
  // TODO(human): return true when Home should suggest a backup.
  return false;
}
