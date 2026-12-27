import { DEFAULT_CONFIG, ZONE_CHOICES, getAllZones, sanitizeConfig, formatTime,
  formatDay, formatDateline, offsetLabel, isDaytime, toggleNewYorkToronto,
  resolveRegionColor } from "./lib/clock.js";

let cfg = sanitizeConfig(DEFAULT_CONFIG);
let renderedKey, renderedZones;
let clockRows = [];
const $ = id => document.getElementById(id);
const darkMode = window.matchMedia("(prefers-color-scheme: dark)");
const effectiveTheme = () => cfg.theme === "auto" ? (darkMode.matches ? "dark" : "light") : cfg.theme;

async function load() {
  const raw = await chrome.storage.sync.get("config");
  cfg = sanitizeConfig(raw.config || DEFAULT_CONFIG);
  populateNewZone();
  renderSettings(); render();
}
async function save() { await chrome.storage.sync.set({ config: cfg }); }

function render() {
  const now = new Date();
  const theme = effectiveTheme();
  const zonesKey = JSON.stringify(cfg.zones);
  const tick = Math.floor(now.getTime() / (cfg.showSeconds ? 1000 : 60000));
  const key = JSON.stringify([tick, cfg.hour12, cfg.showSeconds, zonesKey, theme]);
  if (key === renderedKey) return;
  renderedKey = key;
  const dateline = formatDateline(now);
  if ($("dateline").textContent !== dateline) $("dateline").textContent = dateline;
  if (zonesKey !== renderedZones) {
    renderedZones = zonesKey;
    clockRows = cfg.zones.map(createClockRow);
    $("clocks").replaceChildren(...clockRows.map(({ row }) => row));
  }
  clockRows.forEach(({ update }) => update(now, theme));
}
function createClockRow(z) {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "clock";
  row.title = "Click to copy";
  row.innerHTML = `<span class="city">${escapeHtml(z.label)}<span class="meta"></span></span>
    <span class="time"></span><span class="copy-feedback" role="status"></span>`;
  const meta = row.querySelector(".meta");
  const time = row.querySelector(".time");
  const feedback = row.querySelector(".copy-feedback");
  let copyText, feedbackTimer, colorTheme;
  row.addEventListener("click", async e => {
    const selection = document.getSelection();
    if (e.detail && selection && !selection.isCollapsed && row.contains(selection.anchorNode)) return;
    let result;
    try {
      await navigator.clipboard.writeText(copyText);
      result = "Copied";
    } catch {
      result = "Could not copy";
    }
    clearTimeout(feedbackTimer);
    feedback.textContent = result;
    feedbackTimer = setTimeout(() => { feedback.textContent = ""; }, 1500);
  });
  return {
    row,
    update(now, theme) {
      if (theme !== colorTheme) {
        row.style.setProperty("--region-color", resolveRegionColor(z, theme));
        colorTheme = theme;
      }
      const day = formatDay(now, z.zone);
      const offset = offsetLabel(now, z.zone);
      const localTime = formatTime(now, z.zone, cfg);
      const details = `${day} · ${offset} · ${z.zone}`;
      if (meta.textContent !== details) meta.textContent = details;
      if (time.textContent !== localTime) time.textContent = localTime;
      const daytime = isDaytime(now, z.zone);
      row.classList.toggle("day", daytime);
      row.classList.toggle("night", !daytime);
      copyText = `${z.label} ${localTime} (${day}, ${offset})`;
    },
  };
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderSettings() {
  $("zoneRows").innerHTML = "";
  const theme = effectiveTheme();
  cfg.zones.forEach((z, i) => {
    const row = document.createElement("div"); row.className = "zoneRow";
    row.innerHTML = `<div class="zoneDetails"><input value="${escapeHtml(z.label)}" maxlength="24"
        aria-label="Label for ${z.zone}"><span class="hint">${z.zone}</span></div>`;
    const color = document.createElement("input");
    color.type = "color";
    color.className = "zoneColor";
    const reset = btn("↺", async () => {
      delete z.color;
      updateColor();
      render();
      await save();
    });
    const updateColor = () => {
      color.value = z.color ?? resolveRegionColor(z, theme);
      reset.disabled = !z.color;
    };
    updateColor();
    color.addEventListener("change", async () => {
      z.color = color.value;
      updateColor();
      render();
      await save();
    });
    const up = btn("↑", () => move(i, -1)), down = btn("↓", () => move(i, 1));
    const del = btn("✕", async () => {
      if (cfg.zones.length <= 1) return;
      cfg.zones.splice(i, 1);
      if (!cfg.zones.some(x => x.zone === cfg.badgeZone)) cfg.badgeZone = cfg.zones[0].zone;
      await save(); renderSettings(); render();
    });
    del.disabled = cfg.zones.length <= 1;
    up.disabled = i === 0;
    down.disabled = i === cfg.zones.length - 1;
    const labelButtons = () => {
      color.setAttribute("aria-label", `Colour for ${z.label}`);
      reset.setAttribute("aria-label", `Reset ${z.label} colour to default`);
      reset.title = `Reset ${z.label} colour to default`;
      up.setAttribute("aria-label", `Move ${z.label} up`);
      down.setAttribute("aria-label", `Move ${z.label} down`);
      del.setAttribute("aria-label", `Remove ${z.label}`);
    };
    labelButtons();
    row.querySelector("input").addEventListener("change", async e => {
      z.label = e.target.value.trim() || z.zone;
      e.target.value = z.label;
      labelButtons();
      await save(); renderBadgeZones(); render();
    });
    row.append(color, reset, up, down, del); $("zoneRows").append(row);
  });
  $("swapZone").hidden = !cfg.zones.some(z =>
    z.zone === "America/New_York" || z.zone === "America/Toronto");
  renderBadgeZones();
  document.documentElement.dataset.theme = cfg.theme;
  $("theme").value = cfg.theme;
  $("hour12").checked = cfg.hour12; $("showSeconds").checked = cfg.showSeconds;
}
function populateNewZone() {
  const common = new Set(ZONE_CHOICES);
  const all = getAllZones();
  const rest = all.filter(z => !common.has(z));
  $("newZone").innerHTML =
    `<optgroup label="Common">${ZONE_CHOICES.map(z => `<option>${z}</option>`).join("")}</optgroup>` +
    (rest.length ? `<optgroup label="All IANA zones">${rest.map(z => `<option>${z}</option>`).join("")}</optgroup>` : "");
}
function renderBadgeZones() {
  $("badgeZone").innerHTML = cfg.zones.map(z =>
    `<option value="${z.zone}" ${z.zone === cfg.badgeZone ? "selected" : ""}>${escapeHtml(z.label)}</option>`).join("");
}
function btn(text, fn) { const b = document.createElement("button");
  b.type = "button"; b.textContent = text; b.addEventListener("click", fn); return b; }
async function move(i, d) {
  const j = i + d; if (j < 0 || j >= cfg.zones.length) return;
  [cfg.zones[i], cfg.zones[j]] = [cfg.zones[j], cfg.zones[i]];
  await save(); renderSettings(); render();
}
$("addZone").addEventListener("click", async () => {
  const zone = $("newZone").value;
  if (!zone) return;
  cfg.zones.push({ zone, label: $("newLabel").value.trim() ||
    zone.split("/").pop().replace(/_/g, " ") });
  $("newLabel").value = ""; await save(); renderSettings(); render();
});
$("newLabel").addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.isComposing) $("addZone").click();
});
$("swapZone").addEventListener("click", async () => {
  const badgeIndex = cfg.zones.findIndex(z => z.zone === cfg.badgeZone);
  cfg.zones = toggleNewYorkToronto(cfg.zones);
  if (badgeIndex >= 0) cfg.badgeZone = cfg.zones[badgeIndex].zone;
  await save(); renderSettings(); render();
});
$("hour12").addEventListener("change", async e => { cfg.hour12 = e.target.checked; await save(); render(); });
$("showSeconds").addEventListener("change", async e => { cfg.showSeconds = e.target.checked; await save(); render(); });
$("badgeZone").addEventListener("change", async e => { cfg.badgeZone = e.target.value; await save(); });
$("theme").addEventListener("change", async e => {
  cfg.theme = e.target.value;
  renderSettings(); render();
  await save();
});
darkMode.addEventListener("change", () => {
  if (cfg.theme === "auto") { renderSettings(); render(); }
});
$("resetDefaults").addEventListener("click", async () => {
  cfg = sanitizeConfig(DEFAULT_CONFIG);
  await save(); renderSettings(); render();
});
$("toggleSettings").addEventListener("click", () => {
  const s = $("settings"); s.hidden = !s.hidden;
  $("resetDefaults").hidden = s.hidden;
  $("toggleSettings").textContent = s.hidden ? "Settings" : "Done";
});
load(); setInterval(render, 1000);
