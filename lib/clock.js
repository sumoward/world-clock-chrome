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
export function toggleNewYorkToronto(zones) {
  return zones.map(z => {
    if (z.zone === "America/New_York") {
      if (z.label === z.zone) return { zone: "America/Toronto", label: "America/Toronto" };
      return { zone: "America/Toronto", label: z.label === "New York" ? "Toronto" : z.label };
    }
    if (z.zone === "America/Toronto") {
      if (z.label === z.zone) return { zone: "America/New_York", label: "America/New_York" };
      return { zone: "America/New_York", label: z.label === "Toronto" ? "New York" : z.label };
    }
    return z;
  });
}
export function sanitizeConfig(raw) {
  const cfg = { ...DEFAULT_CONFIG, ...(raw || {}) };
  cfg.zones = (Array.isArray(cfg.zones) ? cfg.zones : [])
    .filter(z => z && isValidZone(z.zone))
    .map(z => ({ zone: z.zone, label: String(z.label || z.zone).slice(0, 24) }));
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
