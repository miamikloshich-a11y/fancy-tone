(() => {
  // Let the navigation bar paint before parsing the embedded demo image.
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    setTimeout(async () => {
      try {
        await loadScript('disco-demo.js');
        await loadScript('tool-editor.js');
      } catch (error) {
        const status = document.getElementById('welcome');
        if (status) status.textContent = 'Не удалось загрузить редактор. Перезагрузите страницу.';
      }
    }, 0);
  }));
})();
