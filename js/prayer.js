// Prayer times and Hijri dates, worked out on this device from the sun's position.
import { addDays, localDate } from "./rules.js";

export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

/** How far the sun is below the horizon at Fajr and Isha, in degrees. Some count Isha in minutes after Maghrib. */
export const METHODS = {
  karachi: { name: "University of Islamic Sciences, Karachi", fajr: 18, isha: 18 },
  mwl: { name: "Muslim World League", fajr: 18, isha: 17 },
  makkah: { name: "Umm al-Qura, Makkah", fajr: 18.5, minutes: 90 },
  egypt: { name: "Egyptian General Authority", fajr: 19.5, isha: 17.5 },
  isna: { name: "Islamic Society of North America", fajr: 15, isha: 15 },
  gulf: { name: "Dubai", fajr: 18.2, isha: 18.2 },
  qatar: { name: "Qatar", fajr: 18, minutes: 90 },
  singapore: { name: "Singapore, Malaysia and Indonesia", fajr: 20, isha: 18 }
};

const HOUR = 3_600_000;
const rad = degrees => degrees * Math.PI / 180, deg = radians => radians * 180 / Math.PI;
const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));

/** The sun's declination in degrees, and how many hours early it is (the equation of time). */
function sun(julianDay) {
  const days = julianDay - 2451545, anomaly = 357.529 + 0.98560028 * days, mean = 280.459 + 0.98564736 * days;
  const longitude = mean + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly), tilt = 23.439 - 0.00000036 * days;
  const early = (mean - deg(Math.atan2(cos(tilt) * sin(longitude), cos(longitude)))) / 15;
  return { declination: deg(Math.asin(sin(tilt) * sin(longitude))), early: early - 24 * Math.round(early / 24) };
}

const hijriMonth = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric" });

/**
 * The five prayers and sunrise for a local date, or null where the sun doesn't rise or set that day.
 * @param {{lat: number, lng: number, method: string, asr: 1|2, adjust: number[]}} place
 */
export function prayerTimes(date, { lat, lng, method, asr, adjust }) {
  const start = Date.parse(`${date}T00:00Z`), rule = METHODS[method];
  const at = hour => sun(start / 86_400_000 + 2440587.5 + (hour - lng / 15) / 24);
  const noon = hour => 12 - at(hour).early;
  /** When the sun is `angle` degrees below the horizon, before (-1) or after (1) noon. */
  function when(angle, side, guess) {
    let hour = guess;
    for (let i = 0; i < 3; i++) {
      const { declination } = at(hour), below = typeof angle === "function" ? angle(declination) : angle;
      hour = noon(hour) + side * deg(Math.acos((-sin(below) - sin(lat) * sin(declination)) / (cos(lat) * cos(declination)))) / 15;
      if (Number.isNaN(hour)) return NaN;
    }
    return hour;
  }
  const sunrise = when(0.833, -1, 6), sunset = when(0.833, 1, 18), night = 24 - (sunset - sunrise);
  if (Number.isNaN(night)) return null;
  // Far north the sky never gets fully dark in summer. There, use a share of the night instead.
  const within = (hour, edge, side, angle) => {
    const share = angle / 60 * night;
    return Math.abs(hour - edge) <= share ? hour : edge + side * share;
  };
  const ramadan = hijriMonth.format(new Date(`${date}T12:00`)).startsWith("9");
  const hours = [
    within(when(rule.fajr, -1, 5), sunrise, -1, rule.fajr),
    noon(12),
    when(declination => -deg(Math.atan(1 / (asr + tan(Math.abs(lat - declination))))), 1, 15),
    sunset,
    rule.minutes ? sunset + (method === "makkah" && ramadan ? 120 : rule.minutes) / 60 : within(when(rule.isha, 1, 19), sunset, 1, rule.isha)
  ];
  if (hours.some(Number.isNaN)) return null;
  const minute = hour => Math.round((start + (hour - lng / 15) * HOUR) / 60_000) * 60_000;
  return { list: hours.map((hour, i) => new Date(minute(hour) + (adjust?.[i] ?? 0) * 60_000)), sunrise: new Date(minute(sunrise)) };
}

/**
 * What matters now: the day being prayed, its times, the prayer of the moment and the next one.
 * A prayer day runs from Fajr to Fajr, so Isha after midnight still belongs to the evening before.
 */
export function prayerNow(store, now) {
  const today = localDate(now), place = store.get("settings", "prayer"), unknown = { date: today, times: null, current: -1, next: null };
  if (!place) return unknown;
  // The latest day whose Fajr has come. While traveling, the city's date can be ahead of or behind this device's.
  const date = [1, 0, -1, -2].map(days => addDays(today, days)).find(day => prayerTimes(day, place)?.list[0] <= now);
  const day = date && prayerTimes(date, place), after = date && prayerTimes(addDays(date, 1), place);
  if (!day || !after) return unknown;
  const begun = day.list.findLastIndex(time => time <= now), upcoming = day.list.findIndex(time => time > now);
  return {
    date,
    times: day.list,
    current: begun === 0 && now >= day.sunrise ? 1 : begun, // Fajr ends at sunrise, so the morning looks ahead to Dhuhr
    next: upcoming < 0 ? { name: PRAYERS[0], time: after.list[0] } : { name: PRAYERS[upcoming], time: day.list[upcoming] }
  };
}

const prayerId = (date, index) => `${date}:${PRAYERS[index].toLowerCase()}`;
export const isPrayed = (store, date, index) => store.get("prayers", prayerId(date, index)) !== undefined;

/** Mark a prayer, or take the mark away. Marks are never counted or scored. */
export function togglePrayer(store, date, index) {
  const id = prayerId(date, index);
  if (store.get("prayers", id)) store.remove("prayers", id);
  else store.put("prayers", { id, date, prayer: PRAYERS[index] });
}

const hijriDate = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" });
const hijriMonths = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "long", year: "numeric" });

/** The calendar can differ from the local moon sighting, so the owner can move it by a day or two. */
const shifted = (store, date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + (store.get("settings", "prayer")?.hijriShift ?? 0), 12);
export const hijri = (store, date) => hijriDate.format(shifted(store, date));
export const hijriRange = (store, from, to) => hijriMonths.formatRange(shifted(store, from), shifted(store, to));
