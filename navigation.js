(() => {
  const header = document.querySelector('.site-head');
  const panel = header.querySelector('.panel');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.setAttribute('aria-controls', panel.id);
  panel.before(toggle);
  function expand(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fermer' : 'Menu';
  }
  expand(false);
  toggle.addEventListener('click', () => expand(toggle.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) expand(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      expand(false);
      toggle.focus();
    }
  });
  for (const type of ['click','focusin']) {
    document.addEventListener(type, event => {
      if (!header.contains(event.target)) expand(false);
    });
  }
  matchMedia('(max-width:1120px)').addEventListener('change', () => expand(false));
  window.addEventListener('pageshow', () => expand(false));
})();
