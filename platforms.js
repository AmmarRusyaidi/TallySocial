// Supported platforms. To add one: add an entry here and its URL to host_permissions in manifest.json.
export const PLATFORMS = [
  { id: 'whatsapp',  name: 'WhatsApp',  color: '#25D366', url: 'https://web.whatsapp.com/',               match: 'https://web.whatsapp.com/*' },
  { id: 'telegram',  name: 'Telegram',  color: '#2AABEE', url: 'https://web.telegram.org/',               match: 'https://web.telegram.org/*' },
  { id: 'instagram', name: 'Instagram', color: '#E1306C', url: 'https://www.instagram.com/direct/inbox/', match: 'https://www.instagram.com/*' },
  { id: 'tiktok',    name: 'TikTok',    color: '#FE2C55', url: 'https://www.tiktok.com/',                 match: 'https://www.tiktok.com/*' },
  { id: 'youtube',   name: 'YouTube',   color: '#FF0000', url: 'https://www.youtube.com/',                match: 'https://www.youtube.com/*' },
  { id: 'reddit',    name: 'Reddit',    color: '#FF4500', url: 'https://www.reddit.com/',                 match: 'https://www.reddit.com/*' }
];

// Sites put unread counts in the tab title, e.g. "(3) WhatsApp" or "5 unread · Telegram".
export function parseCount(title = '') {
  const m = title.match(/^\s*\((\d+)\+?\)/) || title.match(/(\d+)\+?\s+(?:unread|new)\b/i);
  return m ? parseInt(m[1], 10) : 0;
}

export async function getSettings() {
  const { enabled, alerts } = await chrome.storage.sync.get(['enabled', 'alerts']);
  const defaults = Object.fromEntries(PLATFORMS.map(p => [p.id, true]));
  return { enabled: { ...defaults, ...enabled }, alerts: alerts ?? true };
}

export async function focusOrOpen(platform, { pinned = false, active = true } = {}) {
  const [tab] = await chrome.tabs.query({ url: platform.match });
  if (tab) {
    if (active) {
      await chrome.tabs.update(tab.id, { active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
    }
  } else {
    await chrome.tabs.create({ url: platform.url, pinned, active });
  }
}
