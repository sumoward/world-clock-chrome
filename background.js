import { DEFAULT_CONFIG, sanitizeConfig, formatBadgeTime, isDaytime, statusLine } from "./lib/clock.js";

async function updateBadge() {
  const raw = await chrome.storage.sync.get("config");
  const cfg = sanitizeConfig(raw.config || DEFAULT_CONFIG);
  const now = new Date();
  const text = formatBadgeTime(now, cfg.badgeZone, { hour12: cfg.hour12 });
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: isDaytime(now, cfg.badgeZone) ? "#990f3d" : "#0d7680" });
  await chrome.action.setBadgeTextColor?.({ color: "#fff1e5" });
  await chrome.action.setTitle({ title: statusLine(now, { ...cfg, showSeconds: false }) });
}

function scheduleTick() {
  const nextMinute = Math.floor(Date.now() / 60000) * 60000 + 60250;
  chrome.alarms.create("tick", { when: nextMinute, periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(() => {
  scheduleTick();
  updateBadge();
});
chrome.runtime.onStartup.addListener(() => {
  scheduleTick();
  updateBadge();
});
chrome.alarms.onAlarm.addListener(updateBadge);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.config) updateBadge();
});
updateBadge();
