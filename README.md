# TallySocial – All Your Unread Counts

A Chrome extension that shows unread counts from WhatsApp Web, Telegram Web, Instagram, TikTok, YouTube and Reddit in one popup.

## How it works
TallySocial reads only the tab *titles* of those sites (e.g. "(3) WhatsApp"). It never logs in, never reads message content, and sends no data anywhere. Counts only update while the site's tab is open, so use "Open all as pinned tabs".

## Try it locally
1. Unzip this folder.
2. Go to chrome://extensions and turn on Developer mode.
3. Click "Load unpacked" and select the folder.
4. Pin TallySocial to your toolbar, then click "Open all as pinned tabs" and log in to each site.

## Files
- manifest.json – permissions and entry points
- platforms.js – platform list and title parsing (add new platforms here)
- background.js – watches tabs, updates the badge, sends desktop alerts
- popup.html / popup.css / popup.js – the popup UI and settings

## Before publishing
- Test each site's title format; if a site changes it, adjust parseCount() in platforms.js.
- Write a short privacy policy (Chrome Web Store requires one) stating that no data leaves the browser.
- Add screenshots and a 440x280 promo tile for the store listing.
