(() => {
  const header = document.querySelector('.site-head');
  // Date éditoriale du site, à actualiser lors de la prochaine révision.
  const updated = document.createElement('time');
  updated.dateTime = '2026-12-23T16:28:00+01:00';
  const date = new Date(updated.dateTime);
  const zone = { timeZone: 'Europe/Paris' };
  const day = date.toLocaleDateString('fr-FR', zone);
  const hour = date.toLocaleTimeString('fr-FR', { ...zone, hour: '2-digit', minute: '2-digit' });
  updated.textContent = `Mis à jour le ${day} à ${hour}`;
  updated.title = 'Dernière mise à jour du site, heure de Paris';
  const brand = header.querySelector('.brand');
  const identity = document.createElement('div');
  identity.className = 'site-identity';
  brand.before(identity);
  identity.append(brand, updated);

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
  // Menu déroulant « Dossiers » (sur grand écran ; sur mobile, la liste est toujours dépliée).
  for (const drop of header.querySelectorAll('.drop')) {
    const btn = drop.querySelector('.drop-btn');
    const ouvrir = open => btn.setAttribute('aria-expanded', String(open));
    btn.addEventListener('click', () => ouvrir(btn.getAttribute('aria-expanded') !== 'true'));
    drop.addEventListener('keydown', event => {
      if (event.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { ouvrir(false); btn.focus(); event.stopPropagation(); }
    });
    for (const type of ['click', 'focusin']) document.addEventListener(type, event => { if (!drop.contains(event.target)) ouvrir(false); });
  }
  matchMedia('(max-width:1249px)').addEventListener('change', () => expand(false));
  window.addEventListener('pageshow', () => expand(false));
})();
