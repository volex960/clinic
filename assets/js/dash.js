/* ==========================================================================
   مركز تداوي الطبي — سكربت اللوحات (ديمو)
   JavaScript خالص، بدون أي مكتبة خارجية.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'tadawy-demo-session';

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(user) { sessionStorage.setItem(KEY, JSON.stringify(user)); }
  function clearSession() { sessionStorage.removeItem(KEY); }

  var DEMO_USERS = {
    admin: { email: 'admin@demo.com', name: 'د. هدى الشاذلي', role: 'مديرة المركز', kind: 'admin' },
    patient: { email: 'patient@demo.com', name: 'منى عبد الرحمن', role: 'مريضة — ملف ١٠٤٢', kind: 'patient' }
  };

  /* ---------- شاشة الدخول ---------- */
  var authForm = document.querySelector('[data-auth]');
  if (authForm) {
    var wanted = authForm.getAttribute('data-auth');
    var err = document.querySelector('[data-auth-err]');
    authForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (authForm.querySelector('[name=email]').value || '').trim().toLowerCase();
      var pass = authForm.querySelector('[name=password]').value || '';
      var user = DEMO_USERS[wanted];
      if (user && email === user.email && pass === 'demo1234') {
        setSession({ email: user.email, name: user.name, role: user.role, kind: wanted, at: Date.now() });
        window.location.href = wanted === 'admin' ? 'index.html' : 'index.html';
      } else if (err) {
        err.textContent = 'البيانات غير صحيحة. استخدم بيانات الديمو الموضحة بالأسفل.';
        err.classList.add('is-on');
      }
    });
    document.querySelectorAll('[data-fill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var who = btn.getAttribute('data-fill');
        var u = DEMO_USERS[who] || DEMO_USERS[wanted];
        authForm.querySelector('[name=email]').value = u.email;
        authForm.querySelector('[name=password]').value = 'demo1234';
        if (err) err.classList.remove('is-on');
      });
    });
  }

  /* ---------- حماية الصفحة ---------- */
  var shell = document.querySelector('[data-shell]');
  if (shell) {
    var need = shell.getAttribute('data-shell');
    var session = getSession();
    if (!session || session.kind !== need) {
      window.location.replace('../demo/index.html?need=' + need);
      return;
    }
    document.body.style.visibility = 'visible';
    document.querySelectorAll('[data-shell]').forEach(function (el) { el.style.visibility = 'visible'; });
    document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = session.name; });
    document.querySelectorAll('[data-user-role]').forEach(function (el) { el.textContent = session.role; });
    document.querySelectorAll('[data-user-initial]').forEach(function (el) { el.textContent = session.name.trim().charAt(0); });
    document.querySelectorAll('[data-logout]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); clearSession(); window.location.href = '../demo/index.html'; });
    });
  }

  /* ---------- قائمة الجانب على الموبايل ---------- */
  var burger = document.querySelector('.burger-dash');
  if (burger) {
    burger.addEventListener('click', function () { document.body.classList.toggle('side-open'); });
    var bd = document.querySelector('.side__backdrop');
    if (bd) bd.addEventListener('click', function () { document.body.classList.remove('side-open'); });
  }

  /* ---------- تبديل الأقسام ---------- */
  var views = document.querySelectorAll('[data-panel]');
  var navLinks = document.querySelectorAll('.side a[data-view]');
  var viewTitle = document.getElementById('view-title');
  var titles = {};
  navLinks.forEach(function (a) { titles[a.getAttribute('data-view')] = a.textContent.trim(); });

  function show(view) {
    if (!titles[view]) view = navLinks.length ? navLinks[0].getAttribute('data-view') : '';
    views.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== view; });
    navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-view') === view); });
    if (viewTitle && titles[view]) viewTitle.textContent = titles[view];
    document.body.classList.remove('side-open');
    window.scrollTo(0, 0);
  }
  if (views.length) {
    navLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var v = a.getAttribute('data-view');
        history.replaceState(null, '', '#' + v);
        show(v);
      });
    });
    show((location.hash || '').replace('#', '') || (navLinks[0] && navLinks[0].getAttribute('data-view')));
  }

  /* ---------- فلترة الجداول ---------- */
  document.querySelectorAll('[data-filter]').forEach(function (input) {
    var target = document.querySelector(input.getAttribute('data-filter'));
    if (!target) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      target.querySelectorAll('tbody tr').forEach(function (tr) {
        tr.style.display = !q || tr.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
      });
    });
  });

  /* ---------- مودال ---------- */
  document.querySelectorAll('[data-open-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = document.getElementById(btn.getAttribute('data-open-modal'));
      if (m) m.classList.add('is-on');
    });
  });
  document.querySelectorAll('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) m.classList.remove('is-on'); });
    var close = m.querySelector('[data-close]');
    if (close) close.addEventListener('click', function () { m.classList.remove('is-on'); });
  });

  /* ---------- إضافة موعد (ديمو) ---------- */
  var addForm = document.querySelector('[data-add-appointment]');
  if (addForm) {
    addForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = addForm.querySelector('[name=patient]').value.trim();
      var doc = addForm.querySelector('[name=doctor]').value;
      var time = addForm.querySelector('[name=time]').value;
      var tbody = document.querySelector('#appointments-table tbody');
      if (tbody && name) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + time + '</td><td>' + name + '</td><td>' + doc + '</td>' +
                       '<td><span class="tag tag--info">مؤكد</span></td><td>—</td>';
        tbody.prepend(tr);
      }
      addForm.reset();
      var m = addForm.closest('.modal');
      if (m) m.classList.remove('is-on');
    });
  }
})();
