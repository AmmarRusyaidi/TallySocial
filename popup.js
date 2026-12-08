import { PLATFORMS, getSettings, focusOrOpen } from './platforms.js';

const $ = id => document.getElementById(id);

async function render() {
  const { enabled, alerts } = await getSettings();
  const { counts = {}, open = {} } = await chrome.storage.session.get(['counts', 'open']);
  const active = PLATFORMS.filter(p => enabled[p.id]);

  const total = active.reduce((sum, p) => sum + (counts[p.id] || 0), 0);
  $('total').textContent = total ? `${total} unread` : 'All caught up';

  $('list').replaceChildren(...(active.length ? active.map(p => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.className = 'row';
    const n = counts[p.id] || 0;
    const status = !open[p.id]
      ? `<span class="closed">Not open · click to open</span>`
      : `<span class="count ${n ? '' : 'zero'}">${n || '0'}</span>`;
    btn.innerHTML = `<span class="bar" style="background:${p.color}"></span><span class="name">${p.name}</span>${status}`;
    btn.addEventListener('click', () => focusOrOpen(p).then(() => window.close()));
    li.append(btn);
    return li;
  }) : [Object.assign(document.createElement('li'), { className: 'empty', textContent: 'Turn on a platform in Settings to start tracking.' })]));

  $('toggles').replaceChildren(...PLATFORMS.map(p => {
    const label = document.createElement('label');
    label.className = 'toggle';
    const box = Object.assign(document.createElement('input'), { type: 'checkbox', checked: enabled[p.id] });
    box.addEventListener('change', () => chrome.storage.sync.set({ enabled: { ...enabled, [p.id]: box.checked } }));
    label.append(box, ` Track ${p.name}`);
    return label;
  }));
  $('alerts').checked = alerts;
}

$('alerts').addEventListener('change', e => chrome.storage.sync.set({ alerts: e.target.checked }));
$('openAll').addEventListener('click', async () => {
  const { enabled } = await getSettings();
  for (const p of PLATFORMS) if (enabled[p.id]) await focusOrOpen(p, { pinned: true, active: false });
});
chrome.storage.onChanged.addListener(render);
render();
