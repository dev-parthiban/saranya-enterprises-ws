/* Saranya Enterprises — site interactions (no dependencies) */
(() => {
  'use strict';

  // Contact details used by the enquiry form. Edit here if they change.
  const CONFIG = {
    whatsapp: '919150574896',                 // country code + number, digits only
    email: 'saranyaenterprises@outlook.com',
  };

  /* ---------- header state ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile navigation ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  };
  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- active nav link ---------- */
  const navLinks = [...nav.querySelectorAll(':scope > a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = '#' + entry.target.id;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean)
    .forEach((section) => spy.observe(section));

  /* ---------- product filter ---------- */
  const chips = document.querySelectorAll('.chip');
  const products = [...document.querySelectorAll('.product')];
  chips.forEach((chip) => {
    const filter = chip.dataset.filter;
    const count = filter === 'all' ? products.length : products.filter((p) => p.dataset.cat === filter).length;
    const badge = chip.querySelector('.chip__count');
    if (badge) badge.textContent = count;

    chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      products.forEach((p) => {
        const show = filter === 'all' || p.dataset.cat === filter;
        p.hidden = !show;
        if (show) {
          p.classList.add('is-visible');
          p.classList.remove('pop');
          void p.offsetWidth; // restart animation
          p.classList.add('pop');
        }
      });
    });
  });

  /* ---------- enquiry form → WhatsApp / email ---------- */
  const form = document.getElementById('enquiry-form');
  if (form) {
    const status = form.querySelector('.form__status');

    const validate = () => {
      let ok = true;
      form.querySelectorAll('input, select, textarea').forEach((el) => {
        const valid = el.checkValidity();
        el.closest('.field')?.classList.toggle('is-invalid', !valid);
        if (!valid && ok) { el.focus(); ok = false; }
      });
      return ok;
    };

    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field?.classList.contains('is-invalid') && e.target.checkValidity()) field.classList.remove('is-invalid');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.classList.remove('is-ok');
      if (!validate()) {
        status.textContent = 'Please enter your name and a valid phone number.';
        return;
      }

      const d = new FormData(form);
      const val = (k) => String(d.get(k) || '').trim();
      const lines = [
        'Enquiry from the Saranya Enterprises website',
        '',
        `Name: ${val('name')}`,
        `Phone: ${val('phone')}`,
      ];
      if (val('email')) lines.push(`Email: ${val('email')}`);
      if (val('company')) lines.push(`Company: ${val('company')}`);
      lines.push(`Requirement: ${val('requirement')}`);
      if (val('message')) lines.push('', val('message'));
      const text = lines.join('\n');

      const via = e.submitter?.value || 'whatsapp';
      if (via === 'email') {
        const subject = `Enquiry: ${val('requirement')} (${val('name')})`;
        window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
        status.textContent = 'Your email app should open with the enquiry ready to send.';
      } else {
        window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        status.textContent = 'WhatsApp should open with your enquiry ready to send.';
      }
      status.classList.add('is-ok');
    });
  }

  /* ---------- footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
