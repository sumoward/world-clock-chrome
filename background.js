import { DEFAULT_CONFIG, sanitizeConfig, formatTime } from "./lib/clock.js";

async function updateBadge() {
  const raw = await chrome.storage.sync.get("config");
  const cfg = sanitizeConfig(raw.config || DEFAULT_CONFIG);
  const text = formatTime(new Date(), cfg.badgeZone, { hour12: cfg.hour12 })
    .replace(/\s?[AP]M/i, "");
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: "#990f3d" }); // FT claret
  await chrome.action.setBadgeTextColor({ color: "#fff1e5" });       // FT salmon
}
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("tick", { periodInMinutes: 1 });
  updateBadge();
});
chrome.alarms.onAlarm.addListener(updateBadge);
chrome.storage.onChanged.addListener(updateBadge);
updateBadge();
