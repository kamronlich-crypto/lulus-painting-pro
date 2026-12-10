// Lulu's Painting website navigation.
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('primary-navigation');
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('open');
    nav.inert = true;
    nav.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
  };
  const openMenu = () => {
    nav.classList.add('open');
    nav.inert = false;
    nav.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
  };

  if (window.matchMedia('(max-width: 768px)').matches) closeMenu();
  else { nav.inert = false; nav.removeAttribute('aria-hidden'); }
  toggle.addEventListener('click', () => {
    toggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 769px)').addEventListener('change', event => {
    if (event.matches) {
      nav.inert = false;
      nav.removeAttribute('aria-hidden');
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    } else {
      closeMenu();
    }
  });
});
