// Shared world-clock logic (Chrome; mirrored in Kotlin and Python).
export const DEFAULT_CONFIG = {
  hour12: false,
  showSeconds: false,
  badgeZone: "Europe/Dublin",
  theme: "auto", // auto | light | dark
  zones: [
    { zone: "Asia/Kolkata", label: "Bangalore" },
    { zone: "Europe/Dublin", label: "Dublin" },
    { zone: "America/New_York", label: "New York" },
  ],
};
// America/Toronto is offered in the zone picker as the alternative to New York.
export const ZONE_CHOICES = [
  "Asia/Kolkata", "Europe/Dublin", "America/New_York", "America/Toronto",
  "Europe/London", "Europe/Paris", "Asia/Singapore", "Asia/Tokyo",
  "Australia/Sydney", "America/Los_Angeles", "America/Chicago", "UTC",
];
export function getAllZones() {
  if (typeof Intl.supportedValuesOf === "function") {
    try {
      const common = new Set(ZONE_CHOICES);
      const rest = Intl.supportedValuesOf("timeZone").filter(z => !common.has(z));
      return [...ZONE_CHOICES, ...rest];
    } catch { /* fallback below */ }
  }
  return [...ZONE_CHOICES];
}
export function isValidZone(zone) {
  if (typeof zone !== "string" || !zone.trim()) return false;
  try { new Intl.DateTimeFormat("en-GB", { timeZone: zone }); return true; }
  catch { return false; }
}
export function formatTime(date, zone, { hour12 = false, showSeconds = false } = {}) {
  const opts = { timeZone: zone, hour: "2-digit", minute: "2-digit", hour12 };
  if (showSeconds) opts.second = "2-digit";
  return new Intl.DateTimeFormat("en-GB", opts).format(date);
}
export function formatBadgeTime(date, zone, { hour12 = false } = {}) {
  return formatTime(date, zone, { hour12 }).replace(/\D/g, "");
}
export function formatDay(date, zone) {
  return new Intl.DateTimeFormat("en-GB",
    { timeZone: zone, weekday: "short", day: "numeric", month: "short" }).format(date);
}
export function formatDateline(date) {
  return new Intl.DateTimeFormat("en-GB",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
}
export function offsetLabel(date, zone) {
  const parts = new Intl.DateTimeFormat("en-GB",
    { timeZone: zone, timeZoneName: "shortOffset" }).formatToParts(date);
  const p = parts.find(x => x.type === "timeZoneName");
  return p ? p.value.replace("GMT", "UTC") : "";
}
export function isDaytime(date, zone) {
  const h = Number(new Intl.DateTimeFormat("en-GB",
    { timeZone: zone, hour: "numeric", hour12: false }).format(date)) % 24;
  return h >= 7 && h < 19;
}
export const PALETTE = {
  india:       { light: "#B34700", dark: "#FF9933" },
  ireland:     { light: "#0C7038", dark: "#4ADE80" },
  usa:         { light: "#1D4ED8", dark: "#60A5FA" },
  canada:      { light: "#C8102E", dark: "#F87171" },
  uk:          { light: "#1E3A8A", dark: "#7AA2F7" },
  france:      { light: "#0055A4", dark: "#66A3FF" },
  germany:     { light: "#854D0E", dark: "#FACC15" },
  italy:       { light: "#006B4E", dark: "#34D399" },
  spain:       { light: "#B91C1C", dark: "#FB7185" },
  netherlands: { light: "#B53D00", dark: "#FB923C" },
  sweden:      { light: "#005B99", dark: "#FDE047" },
  switzerland: { light: "#B91C1C", dark: "#FCA5A5" },
  poland:      { light: "#BE123C", dark: "#FDA4AF" },
  portugal:    { light: "#166534", dark: "#4ADE80" },
  greece:      { light: "#0369A1", dark: "#38BDF8" },
  ukraine:     { light: "#0057B7", dark: "#FFD700" },
  singapore:   { light: "#BE123C", dark: "#FB7185" },
  japan:       { light: "#BC002D", dark: "#FF6B81" },
  korea:       { light: "#1D4ED8", dark: "#60A5FA" },
  china:       { light: "#B91C1C", dark: "#F87171" },
  taiwan:      { light: "#1E40AF", dark: "#93C5FD" },
  uae:         { light: "#046C4E", dark: "#34D399" },
  israel:      { light: "#0369A1", dark: "#38BDF8" },
  australia:   { light: "#006847", dark: "#FACC15" },
  nz:          { light: "#0F6E66", dark: "#2DD4BF" },
  brazil:      { light: "#15703A", dark: "#4ADE80" },
  mexico:      { light: "#006847", dark: "#34D399" },
  argentina:   { light: "#0369A1", dark: "#7DD3FC" },
  southafrica: { light: "#15703A", dark: "#4ADE80" },
  utc:         { light: "#990F3D", dark: "#E56B8C" },
};
const ZONE_TO_COUNTRY = {
  "Asia/Kolkata": "india", "Asia/Calcutta": "india",
  "Europe/Dublin": "ireland", "Eire": "ireland",
  "America/New_York": "usa", "America/Chicago": "usa", "America/Denver": "usa",
  "America/Los_Angeles": "usa", "America/Phoenix": "usa", "America/Anchorage": "usa",
  "America/Detroit": "usa", "Pacific/Honolulu": "usa",
  "US/Eastern": "usa", "US/Central": "usa", "US/Mountain": "usa", "US/Pacific": "usa",
  "America/Toronto": "canada", "America/Vancouver": "canada", "America/Montreal": "canada",
  "America/Halifax": "canada", "America/Edmonton": "canada", "America/Winnipeg": "canada",
  "America/St_Johns": "canada", "Canada/Eastern": "canada", "Canada/Pacific": "canada",
  "Europe/London": "uk", "Europe/Belfast": "uk", "GB": "uk",
  "Europe/Paris": "france",
  "Europe/Berlin": "germany",
  "Europe/Rome": "italy",
  "Europe/Madrid": "spain", "Atlantic/Canary": "spain",
  "Europe/Amsterdam": "netherlands",
  "Europe/Stockholm": "sweden",
  "Europe/Zurich": "switzerland",
  "Europe/Warsaw": "poland",
  "Europe/Lisbon": "portugal",
  "Europe/Athens": "greece",
  "Europe/Kyiv": "ukraine", "Europe/Kiev": "ukraine",
  "Asia/Singapore": "singapore",
  "Asia/Tokyo": "japan",
  "Asia/Seoul": "korea",
  "Asia/Shanghai": "china", "Asia/Hong_Kong": "china", "Asia/Chongqing": "china",
  "Asia/Taipei": "taiwan",
  "Asia/Dubai": "uae",
  "Asia/Jerusalem": "israel",
  "Pacific/Auckland": "nz",
  "America/Sao_Paulo": "brazil", "America/Fortaleza": "brazil", "America/Recife": "brazil",
  "America/Mexico_City": "mexico", "America/Cancun": "mexico", "America/Monterrey": "mexico",
  "Africa/Johannesburg": "southafrica",
  "UTC": "utc", "Etc/UTC": "utc", "Etc/GMT": "utc", "GMT": "utc",
};
const FALLBACK_COLOURS = [
  { light: "#990F3D", dark: "#E56B8C" },
  { light: "#0D6E77", dark: "#4DB6C0" },
  { light: "#1D4ED8", dark: "#60A5FA" },
  { light: "#0C7038", dark: "#4ADE80" },
  { light: "#B34700", dark: "#FF9933" },
  { light: "#6D28D9", dark: "#C084FC" },
  { light: "#A1420A", dark: "#FBBF24" },
  { light: "#BE123C", dark: "#FB7185" },
];
export function allNationalColourPairs() {
  return [...Object.values(PALETTE), ...FALLBACK_COLOURS];
}
export function normalizeHexColor(raw) {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return undefined;
}
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}
function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(hexA, hexB) {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function adaptColorForTheme(hex, isDark) {
  const norm = normalizeHexColor(hex);
  if (!norm) return isDark ? "#F2E8DD" : "#33302E";
  const bg = isDark ? "#1A1817" : "#FFF1E5";
  if (contrastRatio(norm, bg) >= 4.5) return norm;
  const [r, g, b] = hexToRgb(norm);
  const [tr, tg, tb] = isDark ? [255, 255, 255] : [26, 24, 23];
  for (let step = 1; step <= 20; step++) {
    const t = step / 20;
    const candidate = rgbToHex(r + (tr - r) * t, g + (tg - g) * t, b + (tb - b) * t);
    if (contrastRatio(candidate, bg) >= 4.5) return candidate;
  }
  return isDark ? "#FFFFFF" : "#1A1817";
}
export function defaultZoneColorPair(zone) {
  const direct = ZONE_TO_COUNTRY[zone];
  if (direct) return PALETTE[direct];
  if (zone.startsWith("Australia/")) return PALETTE.australia;
  if (zone.startsWith("America/Argentina/")) return PALETTE.argentina;
  if (zone.startsWith("America/Indiana/") || zone.startsWith("America/Kentucky/")) return PALETTE.usa;
  let hash = 0;
  for (let i = 0; i < zone.length; i++) hash = (hash * 31 + zone.charCodeAt(i)) >>> 0;
  return FALLBACK_COLOURS[hash % FALLBACK_COLOURS.length];
}
export function resolveZoneColorPair(entry) {
  const custom = normalizeHexColor(entry?.color);
  if (custom) {
    return { light: adaptColorForTheme(custom, false), dark: adaptColorForTheme(custom, true) };
  }
  return defaultZoneColorPair(entry?.zone || "UTC");
}
export function resolveZoneColor(entry, isDark) {
  const pair = resolveZoneColorPair(entry);
  return isDark ? pair.dark : pair.light;
}
export function toggleNewYorkToronto(zones) {
  return zones.map(z => {
    const colorProp = z.color ? { color: z.color } : {};
    if (z.zone === "America/New_York") {
      if (z.label === z.zone) return { zone: "America/Toronto", label: "America/Toronto", ...colorProp };
      return { zone: "America/Toronto", label: z.label === "New York" ? "Toronto" : z.label, ...colorProp };
    }
    if (z.zone === "America/Toronto") {
      if (z.label === z.zone) return { zone: "America/New_York", label: "America/New_York", ...colorProp };
      return { zone: "America/New_York", label: z.label === "Toronto" ? "New York" : z.label, ...colorProp };
    }
    return z;
  });
}
export function sanitizeConfig(raw) {
  const cfg = { ...DEFAULT_CONFIG, ...(raw || {}) };
  cfg.zones = (Array.isArray(cfg.zones) ? cfg.zones : [])
    .filter(z => z && isValidZone(z.zone))
    .map(z => {
      const entry = { zone: z.zone, label: String(z.label || z.zone).slice(0, 24) };
      const color = normalizeHexColor(z.color);
      if (color) entry.color = color;
      return entry;
    });
  if (!cfg.zones.length) cfg.zones = DEFAULT_CONFIG.zones.map(z => ({ ...z }));
  if (!isValidZone(cfg.badgeZone) || !cfg.zones.some(z => z.zone === cfg.badgeZone)) {
    cfg.badgeZone = cfg.zones[0].zone;
  }
  cfg.hour12 = !!cfg.hour12; cfg.showSeconds = !!cfg.showSeconds;
  if (!["auto", "light", "dark"].includes(cfg.theme)) cfg.theme = "auto";
  return cfg;
}
export function statusLine(date, cfg) {
  return cfg.zones.map(z =>
    `${z.label} ${formatTime(date, z.zone, cfg)}`).join("  ·  ");
}
