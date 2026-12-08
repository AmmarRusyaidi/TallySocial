import { PLATFORMS, parseCount, getSettings, focusOrOpen } from './platforms.js';

let timer;
function scheduleScan() { clearTimeout(timer); timer = setTimeout(scan, 300); }

async function scan() {
  const { enabled, alerts } = await getSettings();
  const counts = {}, open = {}, viewing = {};
  // The site you're looking at right now: active tab in the focused window.
  const win = await chrome.windows.getLastFocused().catch(() => null);
  for (const p of PLATFORMS) {
    if (!enabled[p.id]) continue;
    const tabs = await chrome.tabs.query({ url: p.match });
    open[p.id] = tabs.length > 0;
    viewing[p.id] = !!win?.focused && tabs.some(t => t.active && t.windowId === win.id);
    counts[p.id] = tabs.reduce((max, t) => Math.max(max, parseCount(t.title)), 0);
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  await chrome.action.setBadgeText({ text: total ? (total > 99 ? '99+' : String(total)) : '' });
  await chrome.action.setBadgeBackgroundColor({ color: '#6E5CF6' });

  const { counts: last = {} } = await chrome.storage.session.get('counts');
  if (alerts) {
    for (const p of PLATFORMS) {
      const before = last[p.id], now = counts[p.id];
      if (before !== undefined && now > before && !viewing[p.id]) {
        chrome.notifications.create(`tallysocial:${p.id}:${Date.now()}`, {
          type: 'basic', iconUrl: 'icons/icon128.png',
          title: p.name, message: `${now} unread`, priority: 1
        });
      }
    }
  }
  await chrome.storage.session.set({ counts, open });
}

chrome.tabs.onUpdated.addListener((_id, info) => {
  if (info.title !== undefined || info.status === 'complete') scheduleScan();
});
chrome.tabs.onRemoved.addListener(scheduleScan);
chrome.storage.onChanged.addListener((_c, area) => { if (area === 'sync') scheduleScan(); });
chrome.runtime.onStartup.addListener(scan);
chrome.runtime.onInstalled.addListener(scan);

chrome.notifications.onClicked.addListener(id => {
  const p = PLATFORMS.find(x => id.startsWith(`tallysocial:${x.id}:`));
  if (p) focusOrOpen(p);
  chrome.notifications.clear(id);
});
