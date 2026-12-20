(() => {
  const page = document.body;
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    page.classList.remove('page-enter');
    void page.offsetWidth;
    page.classList.add('page-enter');
  });
})();
