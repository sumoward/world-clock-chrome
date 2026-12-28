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
export const THEME_PAPER = { light: "#fff1e5", dark: "#1a1817" };
const THEME_CARD = { light: "#f2dfce", dark: "#262220" };
const NATIONAL_COLORS = new Map([
  ...[
    ["#ff9933", "Asia/Kolkata", "Asia/Calcutta"],
    ["#169b62", "Europe/Dublin", "Eire"],
    ["#0a3161", "America/New_York", "America/Detroit", "America/Chicago", "America/Denver",
      "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu",
      "America/Indianapolis", "America/Louisville"],
    ["#d80621", "America/Toronto", "America/Montreal", "America/Vancouver", "America/Edmonton",
      "America/Winnipeg", "America/Halifax", "America/St_Johns"],
    ["#21468b", "Europe/London", "GB", "GB-Eire"],
    ["#0055a4", "Europe/Paris"],
    ["#ed2939", "Asia/Singapore", "Singapore"],
    ["#bc002d", "Asia/Tokyo", "Japan"],
    ["#00843d", "Pacific/Auckland", "Pacific/Chatham", "NZ"],
    ["#dd0000", "Europe/Berlin", "Europe/Busingen"],
    ["#aa151b", "Europe/Madrid", "Atlantic/Canary"],
    ["#008c45", "Europe/Rome"],
    ["#d52b1e", "Europe/Zurich"],
    ["#de2910", "Asia/Shanghai", "Asia/Chongqing", "Asia/Urumqi", "PRC"],
    ["#003478", "Asia/Seoul", "ROK"],
    ["#cf1126", "Asia/Jakarta", "Asia/Makassar", "Asia/Pontianak", "Asia/Jayapura"],
    ["#006847", "America/Mexico_City", "America/Cancun", "America/Monterrey", "America/Tijuana"],
    ["#009739", "America/Sao_Paulo", "America/Bahia", "America/Manaus", "America/Recife"],
    ["#74acdf", "America/Buenos_Aires", "America/Cordoba", "America/Catamarca",
      "America/Jujuy", "America/Mendoza"],
    ["#007749", "Africa/Johannesburg"],
    ["#006c35", "Asia/Riyadh"],
    ["#00732f", "Asia/Dubai"],
    ["#64748b", "UTC", "Etc/UTC", "Etc/GMT", "GMT"],
  ].flatMap(([color, ...zones]) => zones.map(zone => [zone.toLowerCase(), color])),
]);
const FALLBACK_COLORS = ["#7c3d64", "#26687a", "#78612e", "#536ba1", "#566f55", "#a34730"];
const isHexColor = color => typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color);

export function defaultRegionColor(zone) {
  const id = zone.toLowerCase();
  const national = NATIONAL_COLORS.get(id);
  if (national) return national;
  if (id.startsWith("australia/")) return "#006747";
  if (id.startsWith("america/argentina/")) return "#74acdf";
  if (/^america\/(indiana|kentucky|north_dakota)\//.test(id)) return "#0a3161";
  let index = 0;
  for (const char of id) index = (index * 31 + char.charCodeAt(0)) % FALLBACK_COLORS.length;
  return FALLBACK_COLORS[index];
}

function rgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}
function luminance(hex) {
  const [r, g, b] = rgb(hex).map(byte => {
    const value = byte / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(hex1, hex2) {
  const a = luminance(hex1), b = luminance(hex2);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function readableColor(hex, theme) {
  const readable = color => [THEME_PAPER[theme], THEME_CARD[theme]]
    .every(background => contrastRatio(color, background) >= 4.5);
  if (readable(hex)) return hex;
  const channels = rgb(hex);
  const target = theme === "dark" ? 255 : 0;
  const mix = amount => "#" + channels.map(channel =>
    Math.round(channel + (target - channel) * amount / 255).toString(16).padStart(2, "0")).join("");
  let low = 1, high = 255;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (readable(mix(mid))) high = mid;
    else low = mid + 1;
  }
  return mix(low);
}
export function resolveRegionColor(entry, theme) {
  return readableColor(isHexColor(entry.color) ? entry.color : defaultRegionColor(entry.zone), theme);
}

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
// Always 24-hour: the four-character badge has no room for AM/PM.
export function formatBadgeTime(date, zone) {
  return formatTime(date, zone).replace(":", "");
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
    const color = z.color === undefined ? {} : { color: z.color };
    if (z.zone === "America/New_York") {
      if (z.label === z.zone) return { zone: "America/Toronto", label: "America/Toronto", ...color };
      return { zone: "America/Toronto", label: z.label === "New York" ? "Toronto" : z.label, ...color };
    }
    if (z.zone === "America/Toronto") {
      if (z.label === z.zone) return { zone: "America/New_York", label: "America/New_York", ...color };
      return { zone: "America/New_York", label: z.label === "Toronto" ? "New York" : z.label, ...color };
    }
    return z;
  });
}
export function sanitizeConfig(raw) {
  const cfg = { ...DEFAULT_CONFIG, ...(raw || {}) };
  cfg.zones = (Array.isArray(cfg.zones) ? cfg.zones : [])
    .filter(z => z && isValidZone(z.zone))
    .map(z => ({
      zone: z.zone, label: String(z.label || z.zone).slice(0, 24),
      ...(isHexColor(z.color) ? { color: z.color.toLowerCase() } : {}),
    }));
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
