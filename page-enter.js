(() => {
  const page = document.body;
  if (page.classList.contains('tool-page')) {
    const toolbar = document.querySelector('.site-header .toolbar');
    const stage = document.getElementById('stage');
    if (toolbar && stage) {
      const home = document.createComment('toolbar position');
      toolbar.before(home);
      const phone = matchMedia('(max-width:600px)');
      function placeToolbar() {
        if (phone.matches) stage.prepend(toolbar);
        else home.after(toolbar);
      }
      placeToolbar();
      phone.addEventListener('change', placeToolbar);
    }
  }
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    page.classList.remove('page-enter');
    void page.offsetWidth;
    page.classList.add('page-enter');
  });
})();
