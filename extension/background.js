const MENU_ID = 'timepilot-convert-selection';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: 'Convert "%s" in TimePilot',
    contexts: ['selection'],
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== MENU_ID || !info.selectionText) return;
  const query = String(info.selectionText).trim().slice(0, 140);
  if (!query) return;

  const targetUrl = `https://timepilots.netlify.app/time-converter?q=${encodeURIComponent(query)}`;
  chrome.tabs.create({ url: targetUrl });
});
