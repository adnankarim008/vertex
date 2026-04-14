'use strict';

/* ── Sticky nav ─────────────────────────────────────────── */
(function () {
  var wrap = document.getElementById('nav-wrap');
  if (!wrap) return;
  function tick() { wrap.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', tick, { passive: true });
  tick();
})();

/* ── Mobile nav toggle ──────────────────────────────────── */
(function () {
  var burger = document.getElementById('nav-burger');
  var menu   = document.getElementById('nav-menu');
  if (!burger || !menu) return;

  function close() {
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    menu.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', function () {
    var open = this.getAttribute('aria-expanded') === 'true';
    if (open) { close(); return; }
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    menu.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  });

  menu.querySelectorAll('.nav__link').forEach(function (l) {
    l.addEventListener('click', close);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      close(); burger.focus();
    }
  });
})();

/* ── Scroll reveal ─────────────────────────────────────── */
(function () {
  var targets = document.querySelectorAll(
    '.stat, .service, .case, .about__text, .about__stats, .contact__info, .contact-form, .services__header, .projects__header'
  );

  targets.forEach(function (el) { el.setAttribute('data-reveal', ''); });

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

  targets.forEach(function (el) { io.observe(el); });
})();

/* ── Service accordion ──────────────────────────────────── */
(function () {
  var rows = document.querySelectorAll('.service__row');
  rows.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = this.getAttribute('aria-expanded') === 'true';
      var bodyId   = this.getAttribute('aria-controls');
      var body     = bodyId ? document.getElementById(bodyId) : null;

      // Close all others
      rows.forEach(function (other) {
        if (other === btn) return;
        other.setAttribute('aria-expanded', 'false');
        var otherId = other.getAttribute('aria-controls');
        var otherBody = otherId ? document.getElementById(otherId) : null;
        if (otherBody) otherBody.hidden = true;
      });

      // Toggle this one
      this.setAttribute('aria-expanded', String(!expanded));
      if (body) body.hidden = expanded;
    });
  });
})();

/* ── Active nav link on scroll ──────────────────────────── */
(function () {
  var sections = document.querySelectorAll('section[id]');
  var links    = document.querySelectorAll('.nav__link');
  if (!sections.length || !links.length) return;
  if (!('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var id = e.target.id;
      links.forEach(function (l) {
        var active = l.getAttribute('href') === '#' + id;
        l.setAttribute('aria-current', active ? 'page' : 'false');
      });
    });
  }, { threshold: 0.45 });

  sections.forEach(function (s) { io.observe(s); });
})();

/* ── Contact form ───────────────────────────────────────── */
(function () {
  var form    = document.getElementById('contact-form');
  var success = document.getElementById('form-success');
  if (!form) return;

  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }

  function setErr(inputId, errId, msg) {
    var inp = document.getElementById(inputId);
    var err = document.getElementById(errId);
    if (!inp || !err) return;
    err.textContent = msg;
    msg ? inp.setAttribute('aria-invalid', 'true') : inp.removeAttribute('aria-invalid');
  }

  // Clear on input
  [['f-name','err-name'],['f-email','err-email'],['f-msg','err-msg']].forEach(function (pair) {
    var el = document.getElementById(pair[0]);
    if (el) el.addEventListener('input', function () { setErr(pair[0], pair[1], ''); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name    = document.getElementById('f-name');
    var email   = document.getElementById('f-email');
    var msg     = document.getElementById('f-msg');
    var privacy = document.getElementById('f-privacy');
    var privErr = document.getElementById('err-privacy');
    var ok = true;

    if (!name || name.value.trim().length < 2)          { setErr('f-name',  'err-name',  'Please enter your full name.');              ok = false; }
    if (!email || !isEmail(email.value))                 { setErr('f-email', 'err-email', 'Please enter a valid email address.');       ok = false; }
    if (!msg || msg.value.trim().length < 10)            { setErr('f-msg',   'err-msg',   'Tell us a bit about your business goals.');  ok = false; }
    if (!privacy || !privacy.checked) {
      if (privErr) privErr.textContent = 'Please accept the privacy policy.';
      ok = false;
    } else if (privErr) { privErr.textContent = ''; }

    if (!ok) {
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }

    var btn = form.querySelector('[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

    setTimeout(function () {
      form.reset();
      form.hidden = true;
      if (success) { success.hidden = false; success.focus(); }
    }, 700);
  });
})();
