import test from "node:test";
import assert from "node:assert/strict";
import { formatTime, formatDay, offsetLabel, isDaytime, isValidZone,
  sanitizeConfig, statusLine, getAllZones, DEFAULT_CONFIG } from "../lib/clock.js";

// 2026-12-24T12:00:00Z: Dublin UTC+0, Bangalore UTC+5:30, New York UTC-5.
const noon = new Date("2026-12-24T12:00:00Z");

test("winter formatting across default zones and Toronto", () => {
  assert.equal(formatTime(noon, "Europe/Dublin"), "12:00");
  assert.equal(formatTime(noon, "Asia/Kolkata"), "17:30");
  assert.equal(formatTime(noon, "America/New_York"), "07:00");
  assert.equal(formatTime(noon, "America/Toronto"), "07:00");
  assert.match(formatTime(noon, "Europe/Dublin", { hour12: true }), /12:00/);
  assert.equal(formatTime(noon, "Europe/Dublin", { showSeconds: true }), "12:00:00");
  assert.equal(statusLine(noon, DEFAULT_CONFIG),
    "Bangalore 17:30  ·  Dublin 12:00  ·  New York 07:00");
});

test("DST handling in July", () => {
  const july = new Date("2026-07-01T12:00:00Z");
  assert.equal(formatTime(july, "Europe/Dublin"), "13:00");
  assert.equal(formatTime(july, "America/New_York"), "08:00");
});

test("day, offset, and daytime helpers", () => {
  assert.match(formatDay(noon, "Europe/Dublin"), /24 Dec/);
  assert.match(offsetLabel(noon, "Asia/Kolkata"), /UTC\+5:30/);
  assert.equal(isDaytime(noon, "Europe/Dublin"), true);
  assert.equal(isDaytime(new Date("2026-12-24T22:00:00Z"), "Europe/Dublin"), false);
});

test("zone validation and sanitizeConfig deep-copy safety", () => {
  assert.equal(isValidZone("Europe/Dublin"), true);
  assert.equal(isValidZone("Mars/Olympus"), false);
  assert.equal(isValidZone(""), false);
  assert.ok(getAllZones().length >= 12);

  const cfg = sanitizeConfig({ zones: [{ zone: "Bogus/Zone", label: "X" }] });
  assert.deepEqual(cfg.zones, DEFAULT_CONFIG.zones);
  cfg.zones[0].label = "Mutated";
  assert.equal(DEFAULT_CONFIG.zones[0].label, "Bangalore");
});
