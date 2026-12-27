import test from "node:test";
import assert from "node:assert/strict";
import { formatTime, formatBadgeTime, formatDay, formatDateline, offsetLabel, isDaytime, isValidZone,
  sanitizeConfig, statusLine, getAllZones, toggleNewYorkToronto, DEFAULT_CONFIG, ZONE_CHOICES,
  defaultRegionColor, resolveRegionColor, readableColor, contrastRatio } from "../lib/clock.js";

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

test("toolbar badge always uses four digits", () => {
  const midnight = new Date("2026-12-24T00:00:00Z");
  assert.equal(formatBadgeTime(noon, "Asia/Kolkata"), "1730");
  assert.equal(formatBadgeTime(noon, "America/New_York"), "0700");
  assert.equal(formatBadgeTime(noon, "Asia/Kolkata", { hour12: true }), "0530");
  assert.equal(formatBadgeTime(midnight, "UTC"), "0000");
  for (const hour12 of [false, true]) {
    for (let hour = 0; hour < 24; hour++) {
      const date = new Date(Date.UTC(2026, 11, 24, hour, 59));
      assert.match(formatBadgeTime(date, "UTC", { hour12 }), /^\d{4}$/);
    }
  }
});

test("day, offset, and daytime helpers", () => {
  assert.match(formatDay(noon, "Europe/Dublin"), /24 Dec/);
  assert.match(offsetLabel(noon, "Asia/Kolkata"), /UTC\+5:30/);
  assert.equal(isDaytime(noon, "Europe/Dublin"), true);
  assert.equal(isDaytime(new Date("2026-12-24T22:00:00Z"), "Europe/Dublin"), false);
});

test("dateline formats the local calendar date", () => {
  assert.equal(formatDateline(new Date(2026, 11, 24, 12)), "Thursday, 24 December 2026");
});

test("New York and Toronto can be swapped in either direction without mutating the input", () => {
  const { zones } = DEFAULT_CONFIG;
  const toronto = { zone: "America/Toronto", label: "Toronto" };
  const swapped = toggleNewYorkToronto(zones);
  assert.deepEqual(swapped, [...zones.slice(0, 2), toronto]);
  assert.notEqual(swapped, zones);
  assert.equal(zones[2].zone, "America/New_York");
  assert.deepEqual(toggleNewYorkToronto(swapped), zones);
  assert.deepEqual(toggleNewYorkToronto([zones[2], toronto]), [toronto, zones[2]]);
});

test("the swap returns a shallow copy when neither zone is present", () => {
  const zones = DEFAULT_CONFIG.zones.slice(0, 2);
  const swapped = toggleNewYorkToronto(zones);
  assert.notEqual(swapped, zones);
  assert.equal(swapped.length, zones.length);
  swapped.forEach((z, i) => assert.equal(z, zones[i]));
  assert.deepEqual(toggleNewYorkToronto([]), []);
});

test("New York and Toronto keep custom labels in both swap directions", () => {
  const newYork = { zone: "America/New_York", label: "HQ" };
  const toronto = { zone: "America/Toronto", label: "HQ" };
  assert.deepEqual(toggleNewYorkToronto([newYork]), [toronto]);
  assert.deepEqual(toggleNewYorkToronto([toronto]), [newYork]);
});

test("the swap updates raw zone ID labels in both directions", () => {
  const newYork = { zone: "America/New_York", label: "America/New_York" };
  const toronto = { zone: "America/Toronto", label: "America/Toronto" };
  assert.deepEqual(toggleNewYorkToronto([newYork]), [toronto]);
  assert.deepEqual(toggleNewYorkToronto([toronto]), [newYork]);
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

test("sanitizeConfig falls back for an invalid badge zone or theme and truncates labels", () => {
  const zones = [{ zone: "UTC", label: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" }];
  for (const badgeZone of ["Mars/Olympus", "Europe/Dublin"]) {
    const cfg = sanitizeConfig({ zones, badgeZone, theme: "unknown" });
    assert.equal(cfg.badgeZone, "UTC");
    assert.equal(cfg.theme, "auto");
    assert.equal(cfg.zones[0].label, "ABCDEFGHIJKLMNOPQRSTUVWX");
  }
});

test("common zones have national defaults, with a deterministic palette for unmapped zones", () => {
  const expected = [
    "#ff9933", "#169b62", "#0a3161", "#d80621", "#21468b", "#0055a4",
    "#ed2939", "#bc002d", "#006747", "#0a3161", "#0a3161", "#64748b",
  ];
  assert.deepEqual(ZONE_CHOICES.map(defaultRegionColor), expected);
  assert.equal(defaultRegionColor("Asia/Calcutta"), defaultRegionColor("Asia/Kolkata"));
  assert.equal(defaultRegionColor("Australia/Perth"), defaultRegionColor("Australia/Sydney"));
  for (const zone of ["America/Indianapolis", "America/Louisville"]) {
    assert.equal(defaultRegionColor(zone), "#0a3161", zone);
  }
  for (const zone of ["America/Cordoba", "America/Catamarca", "America/Jujuy", "America/Mendoza"]) {
    assert.equal(defaultRegionColor(zone), "#74acdf", zone);
  }
  const fallback = ["Africa/Accra", "Asia/Kathmandu", "Europe/Tallinn"].map(defaultRegionColor);
  assert.equal(new Set(fallback).size, fallback.length);
  assert.equal(defaultRegionColor("africa/accra"), fallback[0]);
  for (const hex of fallback) assert.match(hex, /^#[0-9a-f]{6}$/);
});

test("national, fallback and custom colours meet WCAG AA against paper and hover backgrounds", () => {
  assert.equal(contrastRatio("#ffffff", "#000000"), 21);
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
  assert.equal(readableColor("#000080", "light"), "#000080");
  assert.equal(readableColor("#ffff00", "dark"), "#ffff00");
  for (const [theme, paper, hover] of [
    ["light", "#fff1e5", "#f2dfce"], ["dark", "#1a1817", "#262220"],
  ]) {
    const zones = [...ZONE_CHOICES, "Asia/Kathmandu"].map(zone => ({ zone }));
    const overrides = ["#ffff00", "#ffffff", "#000000", "#000080"].map(color => ({ zone: "UTC", color }));
    for (const entry of [...zones, ...overrides]) {
      const resolved = resolveRegionColor(entry, theme);
      assert.match(resolved, /^#[0-9a-f]{6}$/);
      assert.equal(resolved, readableColor(entry.color ?? defaultRegionColor(entry.zone), theme));
      for (const background of [paper, hover]) {
        assert.ok(contrastRatio(resolved, background) >= 4.5, `${entry.zone} ${resolved} on ${background}`);
      }
    }
    assert.equal(resolveRegionColor({ zone: "UTC", color: "red" }, theme),
      resolveRegionColor({ zone: "UTC" }, theme));
  }
});

test("sanitization normalizes valid overrides and drops malformed or missing colours", () => {
  const zone = { zone: "UTC", label: "UTC" };
  const colored = { ...zone, color: "#aBcDeF" };
  assert.deepEqual(sanitizeConfig({ zones: [colored] }).zones, [{ ...zone, color: "#abcdef" }]);
  assert.equal(colored.color, "#aBcDeF");
  for (const color of [undefined, "", "#123", "#abcdef12", "ffffff", "#zzzzzz", "#abcdef\n", 123, ["#abcdef"]]) {
    assert.deepEqual(sanitizeConfig({ zones: [{ ...zone, color }] }).zones, [zone]);
  }
  assert.deepEqual(sanitizeConfig({ zones: [] }).zones, DEFAULT_CONFIG.zones);
});

test("New York and Toronto swaps keep the row override in either direction", () => {
  const ny = { zone: "America/New_York", label: "New York", color: "#abc123" };
  const toronto = { zone: "America/Toronto", label: "Toronto", color: "#abc123" };
  assert.deepEqual(toggleNewYorkToronto([ny]), [toronto]);
  assert.deepEqual(toggleNewYorkToronto([toronto]), [ny]);
  const [withoutColor] = toggleNewYorkToronto([{ zone: ny.zone, label: ny.zone }]);
  assert.equal(Object.hasOwn(withoutColor, "color"), false);
});
