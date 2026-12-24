import { test } from "node:test";
import assert from "node:assert/strict";
import { daysBetween, localDate } from "../js/rules.js";

function inZone(t, zone) {
  const before = process.env.TZ;
  t.after(() => {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  });
  process.env.TZ = zone;
}

for (const zone of ["Pacific/Kiritimati", "Asia/Kolkata", "UTC", "America/Los_Angeles", "Pacific/Pago_Pago"]) {
  test(`late night and early morning stay on the local day in ${zone}`, t => {
    inZone(t, zone);
    assert.equal(localDate(new Date(2027, 11, 31, 23, 59)), "2027-12-31");
    assert.equal(localDate(new Date(2027, 0, 1, 0, 1)), "2027-01-01");
  });
}

test("one instant is a different date on two sides of the world", t => {
  const instant = new Date("2027-01-01T10:30:00Z");
  inZone(t, "Pacific/Kiritimati");
  assert.equal(localDate(instant), "2027-01-02");
  process.env.TZ = "Pacific/Pago_Pago";
  assert.equal(localDate(instant), "2026-12-31");
});

test("days are counted across month, year and leap day", () => {
  assert.equal(daysBetween("2027-01-31", "2027-02-01"), 1);
  assert.equal(daysBetween("2027-12-31", "2028-01-01"), 1);
  assert.equal(daysBetween("2028-02-28", "2028-03-01"), 2);
  assert.equal(daysBetween("2027-02-28", "2027-03-01"), 1);
  assert.equal(daysBetween("2027-01-05", "2027-01-05"), 0);
  assert.equal(daysBetween("2027-01-05", "2027-01-01"), -4);
});

test("a daylight-saving change does not add or remove a day", t => {
  inZone(t, "Europe/London");
  assert.equal(daysBetween("2027-03-27", "2027-03-29"), 2);
  assert.equal(daysBetween("2027-10-30", "2027-11-01"), 2);
});
