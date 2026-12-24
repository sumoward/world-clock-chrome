import { DEFAULT_CONFIG, ZONE_CHOICES, getAllZones, sanitizeConfig, formatTime,
  formatDay, formatDateline, offsetLabel, isDaytime } from "./lib/clock.js";

let cfg = sanitizeConfig(DEFAULT_CONFIG);
const $ = id => document.getElementById(id);

async function load() {
  const raw = await chrome.storage.sync.get("config");
  cfg = sanitizeConfig(raw.config || DEFAULT_CONFIG);
  renderSettings(); render();
}
async function save() { await chrome.storage.sync.set({ config: cfg }); }

function render() {
  const now = new Date();
  $("dateline").textContent = formatDateline(now);
  $("clocks").innerHTML = cfg.zones.map(z => `
    <div class="clock ${isDaytime(now, z.zone) ? "day" : "night"}">
      <span class="city">${escapeHtml(z.label)}
        <span class="meta">${formatDay(now, z.zone)} · ${offsetLabel(now, z.zone)} · ${z.zone}</span>
      </span>
      <span class="time">${formatTime(now, z.zone, cfg)}</span>
    </div>`).join("");
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderSettings() {
  $("zoneRows").innerHTML = "";
  cfg.zones.forEach((z, i) => {
    const row = document.createElement("div"); row.className = "zoneRow";
    row.innerHTML = `<input value="${escapeHtml(z.label)}" maxlength="24"
        aria-label="Label for ${z.zone}"><span class="hint">${z.zone}</span>`;
    const up = btn("↑", () => move(i, -1)), down = btn("↓", () => move(i, 1));
    const del = btn("✕", async () => {
      if (cfg.zones.length <= 1) return;
      cfg.zones.splice(i, 1);
      if (!cfg.zones.some(x => x.zone === cfg.badgeZone)) cfg.badgeZone = cfg.zones[0].zone;
      await save(); renderSettings(); render();
    });
    del.disabled = cfg.zones.length <= 1;
    row.querySelector("input").addEventListener("change", async e => {
      cfg.zones[i].label = e.target.value.trim() || z.zone; await save(); render(); });
    row.append(up, down, del); $("zoneRows").append(row);
  });
  const common = new Set(ZONE_CHOICES);
  const all = getAllZones();
  const rest = all.filter(z => !common.has(z));
  $("newZone").innerHTML =
    `<optgroup label="Common">${ZONE_CHOICES.map(z => `<option>${z}</option>`).join("")}</optgroup>` +
    (rest.length ? `<optgroup label="All IANA zones">${rest.map(z => `<option>${z}</option>`).join("")}</optgroup>` : "");
  $("badgeZone").innerHTML = cfg.zones.map(z =>
    `<option value="${z.zone}" ${z.zone === cfg.badgeZone ? "selected" : ""}>${escapeHtml(z.label)}</option>`).join("");
  document.documentElement.dataset.theme = cfg.theme;
  $("theme").value = cfg.theme;
  $("hour12").checked = cfg.hour12; $("showSeconds").checked = cfg.showSeconds;
}
function btn(text, fn) { const b = document.createElement("button");
  b.textContent = text; b.addEventListener("click", fn); return b; }
async function move(i, d) {
  const j = i + d; if (j < 0 || j >= cfg.zones.length) return;
  [cfg.zones[i], cfg.zones[j]] = [cfg.zones[j], cfg.zones[i]];
  await save(); renderSettings(); render();
}
$("addZone").addEventListener("click", async () => {
  const zone = $("newZone").value;
  cfg.zones.push({ zone, label: $("newLabel").value.trim() ||
    zone.split("/").pop().replace(/_/g, " ") });
  $("newLabel").value = ""; await save(); renderSettings(); render();
});
$("hour12").addEventListener("change", async e => { cfg.hour12 = e.target.checked; await save(); render(); });
$("showSeconds").addEventListener("change", async e => { cfg.showSeconds = e.target.checked; await save(); render(); });
$("badgeZone").addEventListener("change", async e => { cfg.badgeZone = e.target.value; await save(); });
$("theme").addEventListener("change", async e => { cfg.theme = e.target.value; await save(); renderSettings(); });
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
