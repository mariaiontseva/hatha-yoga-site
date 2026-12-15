/* Reader skin — behaviour
   ---------------------------------------------------------------------
   Runs inside the generated edition in hp/reader/edition/, injected by the
   reader shell. It never edits Max Mustermann's files, and everything here
   is written to no-op quietly if a delivery renames or drops an element, so
   a new build falls back to his own behaviour instead of breaking.

   It does five things his settings.js does not:
     the metre joins the verse number in the margin;
     a film or a plate cited in the commentary is shown there, not linked;
     the rule that closes the group of rows follows the last visible row;
     the contents and the settings get a button each, on their own side;
     the verse grid follows what is being read. */

(function () {
  'use strict';

  var doc = document, root = doc.documentElement;

  /* ---------------------------------------------------- the metre ---- */

  Array.prototype.forEach.call(doc.querySelectorAll('.metre'), function (m) {
    var wrap = m.closest ? m.closest('.main-wrapper') : null;
    var title = wrap && wrap.querySelector('.vers-title');
    if (title) title.appendChild(m);
  });

  /* ---------------------------------------------------- the media ---- */

  var MEDIA = 'a[href$=".mp4"],a[href$=".m4v"],a[href$=".webm"],' +
              'a[href$=".jpg"],a[href$=".jpeg"],a[href$=".png"]';
  var after = new Map();

  Array.prototype.forEach.call(doc.querySelectorAll(MEDIA), function (a) {
    var href = a.getAttribute('href') || '';
    var label = (a.textContent || '').trim();
    var host = (a.closest && (a.closest('p') || a.closest('li'))) || a.parentNode;
    if (!host || !host.parentNode) return;

    var fig = doc.createElement('figure');
    fig.className = 'hp-media';

    var media;
    if (/\.(mp4|m4v|webm)(\?|$)/i.test(href)) {
      media = doc.createElement('video');
      media.controls = true;
      media.preload = 'metadata';
      media.setAttribute('playsinline', '');
    } else {
      media = doc.createElement('img');
      media.loading = 'lazy';
      media.alt = label;
    }
    media.src = href;
    fig.appendChild(media);

    /* "this video" points at the figure; "Figure 1" names it. */
    if (!/^(this|the|that)\s+(video|film|clip|recording)$/i.test(label)) {
      var cap = doc.createElement('figcaption');
      cap.textContent = label;
      fig.appendChild(cap);
    }

    var span = doc.createElement('span');
    span.textContent = label;
    a.parentNode.replaceChild(span, a);

    var anchor = after.get(host) || host;
    host.parentNode.insertBefore(fig, anchor.nextSibling);
    after.set(host, fig);
  });

  /* ------------------------------------------- the rule that closes --- */

  var entries = doc.querySelectorAll('.main-wrapper');

  function markLastRows() {
    Array.prototype.forEach.call(entries, function (entry) {
      var rows = entry.querySelectorAll('details');
      var last = null;
      for (var i = 0; i < rows.length; i++) {
        rows[i].classList.remove('is-last');
        if (rows[i].offsetParent !== null) last = rows[i];
      }
      if (last) last.classList.add('is-last');
    });
  }

  /* ----------------------------------------------- what is shown ----- */

  /* The page opens showing what it has: every layer present, every row
     closed. His default.css hides them all until a filter is turned on,
     which hides the edition from a reader who does not know to look. */
  var filters = doc.querySelectorAll("#filter input[type='checkbox']");
  Array.prototype.forEach.call(filters, function (sw) {
    sw.checked = true;
    var target = sw.dataset && sw.dataset.target;
    if (!target) return;
    Array.prototype.forEach.call(doc.querySelectorAll('.' + target), function (el) {
      el.style.display = 'block';
    });
  });

  var settle;
  doc.addEventListener('change', function () {
    clearTimeout(settle);
    settle = setTimeout(markLastRows, 60);
  }, true);
  doc.addEventListener('click', function () {
    clearTimeout(settle);
    settle = setTimeout(markLastRows, 160);
  }, true);

  markLastRows();

  /* -------------------------------------------- the two buttons ------ */

  var bar = doc.getElementById('topbar');
  var icon = doc.getElementById('settingsIcon');
  var panelLeft = doc.getElementById('panel-left');
  var panelRight = doc.getElementById('panel-right');

  if (bar && panelLeft && panelRight) {
    /* His gear opens both panels at once. Replacing the node drops his
       listeners without touching his file; his outside-click handler then
       sees panelsOpen === false and returns, so nothing fights. */
    if (icon) {
      var fresh = icon.cloneNode(true);
      icon.parentNode.replaceChild(fresh, icon);
    }

    var SVG = 'http://www.w3.org/2000/svg';
    function button(label, path, panelClass) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'hp-barbtn';
      b.setAttribute('aria-expanded', 'false');
      var svg = doc.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      var p = doc.createElementNS(SVG, 'path');
      p.setAttribute('d', path);
      svg.appendChild(p);
      b.appendChild(svg);
      var span = doc.createElement('span');
      span.textContent = label;
      b.appendChild(span);
      b.dataset.panel = panelClass;
      return b;
    }

    var navBtn = button('Contents', 'M4 6.5h16M4 12h16M4 17.5h10', 'hp-nav-open');
    var setBtn = button('Settings',
      'M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4M12 2.8v2.6M12 18.6v2.6' +
      'M4.5 7.8l2.25 1.3M17.25 14.9l2.25 1.3M4.5 16.2l2.25-1.3M17.25 9.1l2.25-1.3',
      'hp-settings-open');

    bar.insertBefore(navBtn, bar.firstChild);
    var home = doc.querySelector('.container-settings-icon') || bar;
    home.appendChild(setBtn);

    function narrow() {
      return (doc.defaultView || window).matchMedia('(max-width:1180px)').matches;
    }
    function set(btn, cls, open) {
      root.classList.toggle(cls, open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function toggle(btn, other) {
      var cls = btn.dataset.panel;
      var open = !root.classList.contains(cls);
      set(btn, cls, open);
      /* On a narrow screen there is room for one panel, not two. */
      if (open && narrow()) set(other, other.dataset.panel, false);
    }
    navBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle(navBtn, setBtn);
    });
    setBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle(setBtn, navBtn);
    });

    function closeAll() {
      set(navBtn, 'hp-nav-open', false);
      set(setBtn, 'hp-settings-open', false);
    }
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
    doc.addEventListener('click', function (e) {
      if (!narrow()) return;
      var t = e.target;
      if (t.closest && (t.closest('#panel-left') || t.closest('#panel-right')
          || t.closest('.hp-barbtn'))) return;
      closeAll();
    });
  }

  /* --------------------------------------------- where am I ---------- */

  /* The verse grid should say what is being read, not what was last
     clicked. Reading every verse's position costs under a millisecond for
     the whole book, so it is read afresh each time rather than remembered:
     a remembered one goes wrong the moment a film loads or a row opens and
     everything below it moves. */
  (function () {
    var links = {};
    Array.prototype.forEach.call(doc.querySelectorAll('.vers-link'), function (a) {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) === '#') links[href.slice(1)] = a;
    });

    var titles = Array.prototype.filter.call(
      doc.querySelectorAll('.vers-title[id]'), function (t) { return links[t.id]; });
    if (!titles.length) return;

    var view = doc.defaultView, current = null, ticking;

    function update() {
      ticking = false;
      var line = view.innerHeight * 0.18, best = null, bestTop = -Infinity;
      for (var i = 0; i < titles.length; i++) {
        var box = titles[i].getBoundingClientRect();
        /* a verse in a chapter that is not on screen measures as nothing,
           and nothing sits at the top of the page */
        if (!box.width && !box.height) continue;
        if (box.top <= line && box.top > bestTop) {
          bestTop = box.top;
          best = titles[i].id;
        }
      }
      if (!best || best === current) return;
      if (current && links[current]) links[current].classList.remove('active');
      links[best].classList.add('active');
      current = best;
    }

    function schedule() {
      if (ticking) return;
      ticking = true;
      setTimeout(update, 80);
    }

    view.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    update();
  })();
})();
