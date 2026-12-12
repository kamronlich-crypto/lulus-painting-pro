/* Lulu's Painting: behaviour
 *
 * Business details: fill these in and the page updates itself.
 * Leave a value empty and that field honestly says "Being confirmed",
 * instead of showing invented contact information.
 */
const BUSINESS = {
  phone: '803-497-1751',
  email: 'luluspaintingservices@gmail.com',
  area: '',
  hours: ''
};

document.addEventListener('DOMContentLoaded', () => {
  setupMenu();
  setupReveal();
  setupQuoteForm();
  renderContact();
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

/* ---------- Mobile menu ---------- */
function setupMenu() {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('primaryNav');
  if (!toggle || !nav) return;

  const isOpen = () => nav.classList.contains('is-open');

  const open = () => {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    const first = nav.querySelector('a');
    if (first) first.focus();
  };

  const close = (returnFocus) => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => {
    if (isOpen()) close(true); else open();
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) close(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) close(true);
  });

  document.addEventListener('click', (event) => {
    if (!isOpen()) return;
    if (nav.contains(event.target) || toggle.contains(event.target)) return;
    close(false);
  });

  const desktop = window.matchMedia('(min-width: 861px)');
  const reset = () => {
    if (desktop.matches && isOpen()) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
  };
  if (desktop.addEventListener) desktop.addEventListener('change', reset);
  else if (desktop.addListener) desktop.addListener(reset);
}

/* ---------- Scroll reveal, safe without JavaScript ---------- */
function setupReveal() {
  const items = document.querySelectorAll('.service-card, .trust-badges li');
  if (!items.length) return;

  // No observer support, or reduced motion: leave everything visible.
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduced) return;

  items.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(14px)';
    el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
  });

  const show = (el) => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  items.forEach((el) => observer.observe(el));

  // Failsafe: if anything went wrong, nothing stays invisible.
  window.setTimeout(() => items.forEach(show), 2500);
}

/* ---------- Quote form ---------- */
function setupQuoteForm() {
  const form = document.getElementById('quoteForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  const setStatus = (message, kind) => {
    status.textContent = message;
    status.classList.remove('is-error', 'is-ok');
    if (kind) status.classList.add(kind);
  };

  const markInvalid = (field, invalid) => {
    if (!field) return;
    if (invalid) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  };

  form.addEventListener('input', (event) => {
    if (event.target.matches('input, select, textarea')) {
      markInvalid(event.target, false);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = form.elements.name;
    const phone = form.elements.phone;
    const email = form.elements.email;
    const job = form.elements.job;
    const message = form.elements.message;

    const missing = [];
    [name, phone, job].forEach((field) => {
      const empty = !field.value.trim() || (field === job && !field.value);
      markInvalid(field, empty);
      if (empty) missing.push(field.labels && field.labels[0]
        ? field.labels[0].textContent.replace(/\s*\(optional\)/i, '').trim()
        : field.name);
    });

    const emailOk = !email.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    markInvalid(email, !emailOk);

    if (missing.length) {
      setStatus(`Please add: ${missing.join(', ')}.`, 'is-error');
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    if (!emailOk) {
      setStatus('That email address does not look right.', 'is-error');
      email.focus();
      return;
    }

    if (!BUSINESS.email) {
      setStatus('Nothing was sent: the form is not connected yet. Your details stay in this page only.', 'is-error');
      return;
    }

    const lines = [
      `Name: ${name.value.trim()}`,
      `Phone: ${phone.value.trim()}`,
      email.value.trim() ? `Email: ${email.value.trim()}` : '',
      `Job: ${job.value}`,
      message.value.trim() ? `Notes: ${message.value.trim()}` : ''
    ].filter(Boolean).join('\n');

    const subject = encodeURIComponent('Quote request from the website');
    const body = encodeURIComponent(lines);
    window.location.href = `mailto:${BUSINESS.email}?subject=${subject}&body=${body}`;

    setStatus('Your email app should open with the request ready to send.', 'is-ok');
  });
}

/* ---------- Contact block ---------- */
function renderContact() {
  const phoneEl = document.getElementById('contactPhone');
  const emailEl = document.getElementById('contactEmail');
  const areaEl = document.getElementById('contactArea');
  const hoursEl = document.getElementById('contactHours');
  const note = document.getElementById('contactNote');

  const fill = (el, value, hrefBuilder) => {
    if (!el) return false;
    if (!value) return false;
    el.classList.remove('is-pending');
    if (hrefBuilder) {
      const link = document.createElement('a');
      link.href = hrefBuilder(value);
      link.textContent = value;
      el.textContent = '';
      el.append(link);
    } else {
      el.textContent = value;
    }
    return true;
  };

  const anyPhone = fill(phoneEl, BUSINESS.phone, (v) => `tel:${v.replace(/[^\d+]/g, '')}`);
  const anyEmail = fill(emailEl, BUSINESS.email, (v) => `mailto:${v}`);
  const anyArea = fill(areaEl, BUSINESS.area);
  const anyHours = fill(hoursEl, BUSINESS.hours);

  if (!note) return;
  if (anyPhone || anyEmail) {
    note.textContent = '';
    note.hidden = true;
  } else if (anyArea || anyHours) {
    note.textContent = 'Phone and email are being added. Send a request through the quote form in the meantime.';
  }
}
