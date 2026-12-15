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

    /* Contents and the editorial matter are both about the edition, so they
       sit together at this level, and the site's own navigation is left to
       say what the site holds. */
    var left = doc.createElement('div');
    left.className = 'hp-barleft';
    left.appendChild(navBtn);
    bar.insertBefore(left, bar.firstChild);

    var em;
    try { em = window.parent && window.parent.document.getElementById('emOpen'); }
    catch (e) { em = null; }
    if (em) {
      var emBtn = button('Editorial Matters',
        'M5.5 4h9l4 4v12h-13zM14.5 4v4h4M8.5 12h7M8.5 16h7', '');
      emBtn.removeAttribute('aria-expanded');
      emBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        em.click();
      });
      left.appendChild(emBtn);
    }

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
      /* the search listens for this, to take the cursor */
      if (open && cls === 'hp-nav-open') {
        try { root.dispatchEvent(new CustomEvent('hp-nav-opened')); } catch (e) {}
      }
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

  /* ------------------------------------------- naming a verse -------- */

  /* A reader who finds a verse should be able to send someone to it, so
     the verse being read is written into the address as 1.30. The reader
     sits in a frame, so the address that matters is the page's own. */

  function pretty(id) {
    var m = /^hp(x?\d+)_(\d+)(?:_(\d+))?$/i.exec(id);
    if (!m) return id;
    function plain(n) { return n.replace(/^0+(?=\d)/, ''); }
    return plain(m[1]).toLowerCase() + '.' + plain(m[2]) +
           (m[3] ? '.' + plain(m[3]) : '');
  }

  var byRef = {};
  Array.prototype.forEach.call(doc.querySelectorAll('.vers-title[id]'),
    function (t) { byRef[pretty(t.id)] = t.id; byRef[t.id] = t.id; });

  var top = window;
  try { top = window.parent && window.parent.location ? window.parent : window; }
  catch (e) { top = window; }

  function writeAddress(id) {
    var ref = '#' + pretty(id);
    try {
      if (top.location.hash !== ref) {
        top.history.replaceState(null, '', top.location.pathname + top.location.search + ref);
      }
    } catch (e) { /* a frame from elsewhere: leave the address alone */ }
  }

  function goTo(id, smooth) {
    var el = doc.getElementById(id);
    if (!el) return false;
    (doc.defaultView).scrollTo({
      top: el.offsetTop - 75,
      behavior: smooth ? 'smooth' : 'auto'
    });
    writeAddress(id);
    return true;
  }

  /* opening the page on a verse someone sent */
  (function () {
    var ref;
    try { ref = decodeURIComponent((top.location.hash || '').slice(1)); } catch (e) { ref = ''; }
    if (!ref || !byRef[ref]) return;
    var el = doc.getElementById(byRef[ref]);
    if (!el) return;

    /* The films and plates above the verse load as the page is read, and
       each one pushes everything below it down, so a single jump lands in
       the wrong place. The verse is held at the top of the window until it
       stops moving, and then let go. */
    var view = doc.defaultView, steady = 0, tries = 0;
    /* the browser also restores the place this page was last left at, and
       it does so after our jump, which would undo it; the address names
       the verse, so that is the better memory of the two */
    try { view.history.scrollRestoration = 'manual'; } catch (e) {}
    var hold = setInterval(function () {
      var off = el.getBoundingClientRect().top - 75;
      if (Math.abs(off) < 4) { steady++; } else { steady = 0; view.scrollBy(0, off); }
      if (steady > 8 || ++tries > 60) clearInterval(hold);
    }, 150);
  })();

  /* his verse and chapter links scroll but say nothing in the address */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.vers-link');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#' && doc.getElementById(href.slice(1))) {
      writeAddress(href.slice(1));
    }
  }, true);

  /* ---------------------------------------------- finding a word ----- */

  /* His Search section is a heading and a note saying to use the browser's
     own find, which cannot see a commentary that is closed. This is a real
     one: it reads the verse, the transliteration and the translation, and
     ignores the diacritics, so hathayogavidya finds haṭhayogavidyā. */

  (function () {
    var host = doc.getElementById('search');
    if (!host) return;

    var box = doc.createElement('div');
    box.className = 'hp-search';

    var field = doc.createElement('input');
    field.type = 'search';
    field.className = 'hp-search-field';
    field.setAttribute('placeholder', 'a word, or a verse number');
    field.setAttribute('aria-label', 'Search the edition');

    var list = doc.createElement('div');
    var count = doc.createElement('p');
    count.className = 'hp-search-count';
    list.className = 'hp-search-results';

    box.appendChild(field);
    box.appendChild(count);
    box.appendChild(list);
    host.appendChild(box);

    function fold(t) {
      return t.normalize ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
                         : t.toLowerCase();
    }

    /* Folding changes the length of the text: Ā becomes a, and one letter can
       become two. To put the mark back on the letters a reader actually sees,
       fold a character at a time and keep, for every folded position, where it
       came from. */
    function foldMap(t) {
      var out = '', map = [], i, j, f;
      for (i = 0; i < t.length; i++) {
        f = fold(t.charAt(i));
        for (j = 0; j < f.length; j++) { out += f.charAt(j); map.push(i); }
      }
      map.push(t.length);
      return { folded: out, map: map };
    }

    /* The found word should be in what is shown, so the line starts near it
       rather than always at its beginning. */
    var SHOWN = 96;
    function writeLine(target, line, q) {
      var fm = foldMap(line), at = q ? fm.folded.indexOf(q) : -1, from = 0, back;
      /* the line is cut to two in the panel, so a word much past the start
         would be marked where nobody sees it */
      if (at > 26) {
        back = Math.max(0, fm.map[at] - 18);
        while (back > 0 && line.charAt(back) !== ' ') back--;
        from = back;
      }
      var text = (from > 0 ? '\u2026' : '') + line.slice(from, from + SHOWN);
      target.textContent = '';
      if (!q) { target.textContent = text; return; }
      var tm = foldMap(text), foldPos = 0, origPos = 0, idx, s0, e0, m;
      while ((idx = tm.folded.indexOf(q, foldPos)) !== -1) {
        s0 = tm.map[idx]; e0 = tm.map[idx + q.length];
        if (s0 > origPos) target.appendChild(doc.createTextNode(text.slice(origPos, s0)));
        m = doc.createElement('mark');
        m.className = 'hp-hit';
        m.textContent = text.slice(s0, e0);
        target.appendChild(m);
        origPos = e0;
        foldPos = idx + q.length;
      }
      target.appendChild(doc.createTextNode(text.slice(origPos)));
    }

    var index = null;
    function build() {
      index = [];
      Array.prototype.forEach.call(doc.querySelectorAll('.main-wrapper'), function (entry) {
        var title = entry.querySelector('.vers-title[id]');
        if (!title) return;
        var trans = entry.querySelector('.vers-translation');
        var latin = entry.querySelector('.vers-latin');
        var text = (latin ? latin.textContent : '') + ' ' + (trans ? trans.textContent : '');
        index.push({
          id: title.id,
          ref: pretty(title.id),
          line: (trans ? trans.textContent : text).replace(/\s+/g, ' ').trim(),
          lat: latin ? latin.textContent.replace(/\s+/g, ' ').trim() : '',
          hay: fold(text) + ' ' + pretty(title.id)
        });
      });
    }

    function show(items, note, q) {
      list.textContent = '';
      if (note) {
        var p = doc.createElement('p');
        p.className = 'hp-search-note';
        p.textContent = note;
        list.appendChild(p);
        return;
      }
      items.forEach(function (it) {
        var a = doc.createElement('a');
        a.className = 'hp-search-hit';
        a.href = '#' + it.id;
        var n = doc.createElement('span');
        n.className = 'hp-search-ref';
        n.textContent = it.ref;
        var t = doc.createElement('span');
        t.className = 'hp-search-line';
        /* a word can be in the verse and not in the translation of it, so
           show whichever line the reader's word is actually in */
        var line = it.line;
        if (q && it.lat && foldMap(it.line).folded.indexOf(q) === -1 &&
            foldMap(it.lat).folded.indexOf(q) !== -1) line = it.lat;
        writeLine(t, line, q);
        a.appendChild(n);
        a.appendChild(t);
        a.addEventListener('click', function (e) {
          e.preventDefault();
          goTo(it.id, true);
        });
        list.appendChild(a);
      });
    }

    var pending, SHOW = 40;
    function run() {
      var q = fold(field.value.trim());
      if (q.length < 2) { list.textContent = ''; count.textContent = ''; return; }
      if (!index) build();
      var hits = [], found = 0;
      for (var i = 0; i < index.length; i++) {
        if (index[i].hay.indexOf(q) !== -1) {
          found++;
          if (hits.length < SHOW) hits.push(index[i]);
        }
      }
      count.textContent = found
        ? found + (found === 1 ? ' verse' : ' verses') + (found > SHOW ? ', first ' + SHOW : '')
        : '';
      show(hits, hits.length ? null : 'Nothing with those letters.', q);
    }

    field.addEventListener('input', function () {
      clearTimeout(pending);
      pending = setTimeout(run, 160);
    });

    /* down the list and into the book without letting go of the keyboard */
    var on = -1;
    function mark(i) {
      var hits = list.querySelectorAll('.hp-search-hit');
      if (!hits.length) return;
      if (i < 0) i = hits.length - 1;
      if (i >= hits.length) i = 0;
      Array.prototype.forEach.call(hits, function (h) { h.classList.remove('is-on'); });
      hits[i].classList.add('is-on');
      hits[i].scrollIntoView({ block: 'nearest' });
      on = i;
    }
    field.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        /* the first Escape clears what was typed, and only a second one
           closes the panel */
        if (field.value) {
          e.stopPropagation();
          field.value = ''; list.textContent = ''; count.textContent = ''; on = -1;
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!list.querySelector('.hp-search-hit')) return;
        e.preventDefault();
        mark(on + (e.key === 'ArrowDown' ? 1 : -1));
        return;
      }
      if (e.key === 'Enter') {
        var hits = list.querySelectorAll('.hp-search-hit');
        if (!hits.length) return;
        e.preventDefault();
        (hits[on >= 0 ? on : 0]).click();
      }
    });
    list.addEventListener('mousemove', function (e) {
      var a = e.target.closest && e.target.closest('.hp-search-hit');
      if (!a) return;
      var hits = list.querySelectorAll('.hp-search-hit');
      mark(Array.prototype.indexOf.call(hits, a));
    });

    /* opening Contents puts the cursor in the field, so a reader can type
       straight away; not on a phone, where it would throw up the keyboard
       over the chapter list */
    root.addEventListener('hp-nav-opened', function () {
      if (doc.defaultView.innerWidth > 1180) field.focus();
    });

    /* and the usual way of asking for a search opens it */
    doc.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (t && t.isContentEditable)) return;
      e.preventDefault();
      if (!root.classList.contains('hp-nav-open')) {
        var btn = doc.querySelector('.hp-barbtn');
        if (btn) btn.click();
      }
      field.focus();
      field.select();
    });
  })();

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
      writeAddress(best);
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
