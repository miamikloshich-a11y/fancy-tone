// Open the home page for a fresh visit or a reload of a secondary page.
(() => {
  const page = location.pathname.split('/').pop() || 'index.html';
  const secondary = page === 'tool.html' || page === 'about.html';
  const exampleFrame = new URLSearchParams(location.search).get('example') === '1' && window.parent !== window;
  const navigation = performance.getEntriesByType('navigation')[0];
  const key = 'fancy-tone-internal-navigation';
  if (navigation?.type === 'reload' && !exampleFrame) {
    try { sessionStorage.removeItem('fancy-tone-editor-state'); } catch (error) {}
  }
  if (secondary && !exampleFrame) {
    let internal = false;
    try {
      const entry = JSON.parse(sessionStorage.getItem(key) || 'null');
      internal = entry?.page === page && Date.now() - entry.time < 10000;
      sessionStorage.removeItem(key);
    } catch (error) {}
    let fromSite = false;
    try {
      const referrer = new URL(document.referrer);
      const directory = new URL('.', location.href).href;
      fromSite = new URL('.', referrer.href).href === directory;
    } catch (error) {}
    if (navigation?.type === 'reload' || (navigation?.type !== 'back_forward' && !internal && !fromSite)) {
      location.replace(new URL('index.html', location.href).href);
      return;
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = new URL(link.href, location.href);
    if (new URL('.', destination.href).href !== new URL('.', location.href).href) return;
    const targetPage = destination.pathname.split('/').pop();
    if (!['tool.html', 'about.html', 'index.html'].includes(targetPage)) return;
    try { sessionStorage.setItem(key, JSON.stringify({page: targetPage, time: Date.now()})); } catch (error) {}
  }, true);
})();
