import assert from "node:assert";
import { formatTime, isValidZone, sanitizeConfig, statusLine,
  DEFAULT_CONFIG } from "../lib/clock.js";
// 2026-12-24T12:00:00Z: Dublin UTC+0, Bangalore UTC+5:30, New York UTC-5.
const noon = new Date("2026-12-24T12:00:00Z");
assert.equal(formatTime(noon, "Europe/Dublin"), "12:00");
assert.equal(formatTime(noon, "Asia/Kolkata"), "17:30");
assert.equal(formatTime(noon, "America/New_York"), "07:00");
assert.equal(formatTime(noon, "America/Toronto"), "07:00");
assert.match(formatTime(noon, "Europe/Dublin", { hour12: true }), /12:00/);
assert.equal(formatTime(noon, "Europe/Dublin", { showSeconds: true }), "12:00:00");
// DST: July Dublin is UTC+1, New York UTC-4.
const july = new Date("2026-07-01T12:00:00Z");
assert.equal(formatTime(july, "Europe/Dublin"), "13:00");
assert.equal(formatTime(july, "America/New_York"), "08:00");
assert.equal(isValidZone("Europe/Dublin"), true);
assert.equal(isValidZone("Mars/Olympus"), false);
const cfg = sanitizeConfig({ zones: [{ zone: "Bogus/Zone", label: "X" }] });
assert.deepEqual(cfg.zones, DEFAULT_CONFIG.zones);
assert.equal(statusLine(noon, DEFAULT_CONFIG),
  "Bangalore 17:30  ·  Dublin 12:00  ·  New York 07:00");
console.log("chrome clock tests: all passed");
