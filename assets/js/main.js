/* ==========================================================================
   مركز تداوي الطبي — سكربت الموقع
   JavaScript خالص، بدون أي مكتبة خارجية.
   ========================================================================== */
(function () {
  'use strict';

  var noAnim = /(?:\?|&)anim=off/.test(window.location.search) ||
               document.documentElement.classList.contains('no-anim');

  /* ---------- 1. ظهور العناصر عند التمرير ---------- */
  var items = document.querySelectorAll('[data-reveal]');
  if (noAnim || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 2. قائمة الموبايل ---------- */
  var burger = document.querySelector('[data-burger]');
  if (burger) {
    burger.addEventListener('click', function () {
      document.body.classList.toggle('nav-open');
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    });
  }

  /* ---------- 3. اختيار وقت الحجز ---------- */
  var slots = document.querySelectorAll('[data-slot]');
  slots.forEach(function (s) {
    s.addEventListener('click', function () {
      slots.forEach(function (o) { o.classList.remove('is-on'); o.setAttribute('aria-pressed', 'false'); });
      s.classList.add('is-on');
      s.setAttribute('aria-pressed', 'true');
    });
  });

  /* ---------- 4. نموذج الحجز ---------- */
  var bookForm = document.querySelector('[data-book-form]');
  if (bookForm) {
    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var chosen = document.querySelector('[data-slot].is-on');
      var note = document.querySelector('[data-book-note]');
      if (!chosen) {
        alert('اختر وقتًا من الأوقات المتاحة أولًا.');
        return;
      }
      if (!bookForm.checkValidity()) { bookForm.reportValidity(); return; }
      if (note) { note.classList.add('is-on'); note.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      bookForm.reset();
      slots.forEach(function (o) { o.classList.remove('is-on'); });
    });
  }

  /* ---------- 5. نموذج التواصل ---------- */
  var contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
      var note = document.querySelector('[data-contact-note]');
      if (note) { note.classList.add('is-on'); }
      contactForm.reset();
    });
  }

  /* ---------- 6. أقل تاريخ للحجز = اليوم ---------- */
  var dateInput = document.getElementById('date');
  if (dateInput) {
    var t = new Date();
    var iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    dateInput.min = iso;
    dateInput.value = iso;
  }
})();
