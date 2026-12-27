import test from "node:test";
import assert from "node:assert/strict";
import { formatTime, formatBadgeTime, formatDay, formatDateline, offsetLabel, isDaytime, isValidZone,
  sanitizeConfig, statusLine, getAllZones, toggleNewYorkToronto, DEFAULT_CONFIG,
  allNationalColourPairs, contrastRatio, adaptColorForTheme, normalizeHexColor,
  resolveZoneColor, resolveZoneColorPair } from "../lib/clock.js";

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

test("national colour defaults are distinct per region and WCAG AA readable in light and dark", () => {
  const sample = [...DEFAULT_CONFIG.zones, { zone: "America/Toronto", label: "Toronto" }];
  assert.equal(new Set(sample.map(z => resolveZoneColor(z, false))).size, 4);
  assert.equal(new Set(sample.map(z => resolveZoneColor(z, true))).size, 4);
  assert.notEqual(
    resolveZoneColor({ zone: "America/New_York" }, false),
    resolveZoneColor({ zone: "America/Toronto" }, false),
  );
  for (const pair of allNationalColourPairs()) {
    assert.ok(contrastRatio(pair.light, "#FFF1E5") >= 4.5, `light ${pair.light}`);
    assert.ok(contrastRatio(pair.dark, "#1A1817") >= 4.5, `dark ${pair.dark}`);
  }
});

test("custom hex overrides sanitize cleanly, survive swaps, and adapt for contrast", () => {
  assert.equal(normalizeHexColor("#abc"), "#AABBCC");
  assert.equal(normalizeHexColor("nope"), undefined);
  const cfg = sanitizeConfig({
    zones: [
      { zone: "America/New_York", label: "New York", color: "#6d28d9" },
      { zone: "Europe/Dublin", label: "Dublin", color: "bad" },
    ],
  });
  assert.equal(cfg.zones[0].color, "#6D28D9");
  assert.equal(cfg.zones[1].color, undefined);
  const swapped = toggleNewYorkToronto(cfg.zones);
  assert.equal(swapped[0].zone, "America/Toronto");
  assert.equal(swapped[0].color, "#6D28D9");
  const pair = resolveZoneColorPair({ zone: "UTC", color: "#000000" });
  assert.ok(contrastRatio(pair.dark, "#1A1817") >= 4.5);
  assert.ok(contrastRatio(adaptColorForTheme("#FFFF00", false), "#FFF1E5") >= 4.5);
});
