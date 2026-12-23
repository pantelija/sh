/* Strap Hunter site search. Opens from any element with [data-sh-search], from the "/" key, or from ?q= in the URL.
   Loads js/minisearch.min.js and data/search.json only on first open. */
(function () {
  "use strict";
  var INDEX_V = "idx-ec68c486"; /* set by tools/build-search.py to a hash of data/search.js */
  var LIB = "js/minisearch.min.js?v=7.3.0";
  var SYN = {"speedy": "speedmaster", "seamaster": "omega", "speedmaster": "omega", "sub": "submariner", "bb58": "black bay",
    "hook": "velcro", "loop": "velcro", "croc": "crocodile", "gator": "alligator", "horween": "chromexcel",
    "fkm": "rubber", "silicone": "rubber", "nylon": "nato", "pass": "pass-through", "bracelet": "metal", "usa": "united states",
    "america": "united states", "england": "united kingdom", "britain": "united kingdom", "gb": "united kingdom"};
  var ORDER = {"Review": 0, "Store": 1, "Strap type": 2, "Article": 3, "Country": 4, "Page": 5};
  var LABELS = {"Review": "Reviews", "Store": "Stores", "Strap type": "Strap types", "Article": "Articles", "Country": "Stores by country", "Page": "Pages"};
  var POPULAR = ["Artem", "CNS", "Delugs", "Epsom", "Leather", "Nato", "Sailcloth", "Watch Events"]; /* fallback; the live list comes from tools/search-settings.json via data/search.js */
  var DOCS = {}, TYPES = [], STORES = [], REVIEWS = [];
  var ms = null, loading = null, box, input, body, lastQ = "", active = -1;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }

  function load() {
    if (loading) return loading;
    loading = new Promise(function (ok, fail) {
      var s = document.createElement("script"); s.src = LIB; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
    }).then(function () {
      return new Promise(function (ok, fail) {
        var s = document.createElement("script"); s.src = "data/search.js?v=" + INDEX_V;
        s.onload = function () { ok(window.SH_SEARCH); }; s.onerror = fail; document.head.appendChild(s);
      });
    })
      .then(function (data) {
        ms = new MiniSearch({
          fields: ["t", "tg", "l", "d", "h", "w"],
          storeFields: ["t", "k", "d", "i", "s", "dt", "l"],
          searchOptions: {boost: {t: 6, tg: 4, l: 4, d: 2, h: 2, w: 1}, prefix: function (t) { return t.length >= 3; },
            fuzzy: function (t) { return t.length >= 6 ? 0.2 : false; }, combineWith: "AND"}
        });
        if (data.popular && data.popular.length) POPULAR = data.popular;
        if (data.syn) SYN = data.syn;
        if (input && !input.value.trim()) hints();
        ms.addAll(data.docs);
        data.docs.forEach(function (d) { DOCS[d.id] = d; if (d.k === "Strap type") TYPES.push(d); else if (d.k === "Store") STORES.push(d); else if (d.k === "Review") REVIEWS.push(d); });
      });
    return loading;
  }

  function build() {
    box = el("div", "sh-search"); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Search Strap Hunter"); box.hidden = true;
    var panel = el("div", "sh-search-panel");
    var bar = el("div", "sh-search-bar");
    bar.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    input = el("input"); input.type = "search"; input.placeholder = "Search reviews, stores, articles…"; input.setAttribute("aria-label", "Search"); input.autocomplete = "off";
    var close = el("button", "sh-search-close", "Close"); close.type = "button";
    bar.appendChild(input); bar.appendChild(close);
    body = el("div", "sh-search-body");
    panel.appendChild(bar); panel.appendChild(body); box.appendChild(panel); document.body.appendChild(box);
    close.addEventListener("click", hide);
    box.addEventListener("click", function (e) { if (e.target === box) hide(); });
    var t; input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(run, 60); });
    input.addEventListener("keydown", function (e) {
      var links = body.querySelectorAll("a.sh-r");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (!links.length) return;
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links.forEach(function (a, i) { a.classList.toggle("on", i === active); }); links[active].scrollIntoView({block: "nearest"});
      } else if (e.key === "Enter" && links.length) { location.href = links[active > -1 ? active : 0].getAttribute("href"); }
    });
    hints();
  }

  function hints() {
    body.innerHTML = '<p class="sh-search-label">Popular searches</p>';
    var w = el("div", "sh-search-chips");
    POPULAR.forEach(function (p) { var b = el("button", "", esc(p)); b.type = "button"; b.addEventListener("click", function () { input.value = p; run(); input.focus(); }); w.appendChild(b); });
    body.appendChild(w);
  }

  var QSTOP = {}; "a an and the for of to in on with my best good cheap cheapest under below over above around about strap straps watch watches band bands".split(" ").forEach(function (w) { QSTOP[w] = 1; });
  var dropped = [];
  function phrase(s) { var w = s.split(" "); return w.length > 1 ? {combineWith: "AND", queries: w} : s; }
  function node(t) { var s = SYN[t]; return s ? {combineWith: "OR", queries: [t, phrase(s)]} : t; }
  function query(q) {
    var all = q.toLowerCase().split(/[\s,]+/).filter(Boolean); dropped = [];
    var terms = all.filter(function (t) { return !QSTOP[t]; }); if (!terms.length) terms = all;
    var r = ms.search({combineWith: "AND", queries: terms.map(node)});
    if (!r.length && terms.length > 1) {
      // drop words that match nothing on their own, then try again with the rest
      var keep = terms.filter(function (t) { var hit = ms.search({combineWith: "AND", queries: [node(t)]}).length > 0; if (!hit) dropped.push(t); return hit; });
      if (keep.length) r = ms.search({combineWith: "AND", queries: keep.map(node)});
      if (!r.length && keep.length > 1) r = ms.search({combineWith: "OR", queries: keep.map(node)});
    }
    return r;
  }

  function hl(text, q) {
    var t = esc(text), terms = q.toLowerCase().split(/\s+/).filter(function (x) { return x.length > 1; });
    terms.forEach(function (w) { t = t.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
    return t;
  }

  function item(r, q) {
    var meta = r.k === "Review" && r.s ? '<b>' + r.s + '/100</b> · ' + esc(r.d || "") :
      r.k === "Store" ? esc([r.l, r.d].filter(Boolean).join(" · ")) :
      r.k === "Article" ? esc([r.dt, r.d].filter(Boolean).join(" · ")) : esc(r.d || "");
    var img = r.i ? '<img src="' + esc(r.i) + '" alt="" loading="lazy"' + (r.k === "Store" ? ' class="sh-logo"' : "") + ">" : '<span class="sh-noimg"></span>';
    return '<a class="sh-r" href="' + esc(r.id) + '">' + img + '<span class="sh-r-text"><span class="sh-r-t">' + hl(r.k === "Review" ? r.t.replace(/^Review:\s*/, "") : r.t, q) + '</span><span class="sh-r-m">' + meta + "</span></span></a>";
  }


  function normq(q) { return q.toLowerCase().replace(/®/g, "").replace(/[^0-9a-z&]+/g, " ").trim().split(" ").filter(function (w) { return w && !QSTOP[w]; }).join(" "); }
  function findType(qn) {
    if (!qn) return null;
    var alt = qn.replace(/s$/, "");
    for (var i = 0; i < TYPES.length; i++) { var al = TYPES[i].al || []; if (al.indexOf(qn) > -1 || al.indexOf(alt) > -1) return TYPES[i]; }
    return null;
  }
  // "leat", "leath": a part word that starts only one strap type (its variants, like Leather Nato, don't count).
  // Skipped when a store name starts the same way ("chro" = CHROONOO), or two types fit ("cord").
  function prefixType(qn) {
    if (qn.length < 4 || findStores(qn).length) return null;
    var c = [];
    TYPES.forEach(function (t) {
      var m = (t.al || []).filter(function (a) { return a.indexOf(qn) === 0; });
      if (m.length) c.push({t: t, m: m, s: m.reduce(function (x, y) { return y.length < x.length ? y : x; })});
    });
    var keep = c.filter(function (x) { return !c.some(function (y) { return y !== x && y.s !== x.s && x.m.every(function (a) { return y.m.some(function (b) { return a.indexOf(b) === 0; }); }); }); });
    return keep.length === 1 ? keep[0].t : null;
  }
  function findStores(qn) {
    if (qn.length < 3) return [];
    var ns = qn.replace(/ /g, "");
    return STORES.filter(function (s) { return (s.al || []).some(function (a) { return a.indexOf(qn) === 0 || a.replace(/ /g, "").indexOf(ns) === 0; }); });
  }
  function group(label, list, q, cap, total) {
    var g = el("section", "sh-group");
    g.innerHTML = '<p class="sh-search-label">' + label + ' <span>' + (total || list.length) + "</span></p>" + list.slice(0, cap).map(function (r) { return item(r, q); }).join("");
    if (list.length > cap) {
      var more = el("button", "sh-more", "Show all " + list.length); more.type = "button";
      more.addEventListener("click", function () { more.insertAdjacentHTML("beforebegin", list.slice(cap).map(function (r) { return item(r, q); }).join("")); more.remove(); });
      g.appendChild(more);
    }
    body.appendChild(g);
  }
  function renderType(tp, q, res) {
    body.innerHTML = "";
    var best = el("section", "sh-group sh-best"); best.innerHTML = '<p class="sh-search-label">Best match</p>' + item(tp, q); body.appendChild(best);
    var fam = [tp.id].concat(tp.ch || []);
    if (tp.ch) {
      var c = el("section", "sh-group"); c.innerHTML = '<p class="sh-search-label">Types of ' + esc((tp.sl || tp.t).toLowerCase()) + "</p>";
      var w = el("div", "sh-search-chips");
      w.innerHTML = tp.ch.filter(function (id) { return DOCS[id]; }).map(function (id) { return '<a class="sh-chip" href="' + id + '">' + esc(DOCS[id].sl || DOCS[id].t) + "</a>"; }).join("");
      c.appendChild(w); body.appendChild(c);
    }
    var revs = REVIEWS.filter(function (r) { return (r.rc || []).some(function (x) { return fam.indexOf(x) > -1; }); }).sort(function (a, b) { return (b.s || 0) - (a.s || 0); });
    if (revs.length) group("Reviews", revs, q, 4);
    // recommended stores on that category page first (in page order), then the rest A to Z
    var stores = STORES.filter(function (s) { return (s.ty || []).indexOf(tp.id) > -1; }).sort(function (a, b) {
      var ra = a.rec && a.rec[tp.id] != null ? a.rec[tp.id] : 1e6, rb = b.rec && b.rec[tp.id] != null ? b.rec[tp.id] : 1e6;
      return ra - rb || a.t.localeCompare(b.t); });
    if (stores.length) group("Stores that sell " + esc((tp.sl || tp.t).toLowerCase()), stores.map(function (s) { return s.rec && s.rec[tp.id] != null ? Object.assign({}, s, {d: "Recommended · " + (s.d || "")}) : s; }), q, 4);
    var arts = res.filter(function (r) { return r.k === "Article"; });
    if (arts.length) group("Articles", arts, q, 3);
  }
  function renderStores(list, q, res) {
    body.innerHTML = "";
    var ids = list.map(function (s) { return s.id; });
    group("Stores", list, q, 4);
    var revs = REVIEWS.filter(function (r) { return ids.indexOf(r.rs) > -1; }).sort(function (a, b) { return (b.s || 0) - (a.s || 0); });
    if (revs.length) group("Our reviews", revs, q, 4);
    var arts = res.filter(function (r) { return r.k === "Article"; });
    if (arts.length) {
      var b = el("button", "sh-more sh-also", "Also mentioned in " + arts.length + " article" + (arts.length > 1 ? "s" : "") + " →"); b.type = "button";
      b.addEventListener("click", function () { b.remove(); group("Articles", arts, q, 3); });
      body.appendChild(b);
    }
  }

  function run() {
    var q = input.value.trim(); active = -1;
    if (q === lastQ && body.querySelector(".sh-group, .sh-search-empty")) return;
    lastQ = q;
    if (!q) { hints(); return; }
    if (!ms) { body.innerHTML = '<p class="sh-search-label">Loading…</p>'; load().then(run, function () { body.innerHTML = '<div class="sh-search-empty"><p>Search could not load. Please try again.</p></div>'; loading = null; }); return; }
    var res = query(q), qn = normq(q);
    var tp = findType(qn) || prefixType(qn);
    if (tp) { renderType(tp, q, res); return; }
    var st = findStores(qn); if (!st.length) st = findStores(q.toLowerCase().replace(/®/g, "").replace(/[^0-9a-z&]+/g, " ").trim());
    if (st.length && st.length <= 5) { renderStores(st, q, res); return; }
    if (!res.length) {
      body.innerHTML = '<div class="sh-search-empty"><p>Nothing found for <b>' + esc(q) + '</b>.</p><p>Try a strap type, a store name or a watch brand, or browse <a href="all">all stores</a>.</p></div>';
      return;
    }
    var groups = {}, best = {};
    res.forEach(function (r) { (groups[r.k] = groups[r.k] || []).push(r); if (!(r.k in best)) best[r.k] = r.score; });
    var keys = Object.keys(groups).sort(function (a, b) { return best[b] - best[a] || ORDER[a] - ORDER[b]; });
    body.innerHTML = '<p class="sh-search-count">' + res.length + ' result' + (res.length > 1 ? "s" : "") + (dropped.length ? ' · no matches for <s>' + esc(dropped.join(" ")) + '</s>' : "") + "</p>";
    keys.forEach(function (k) {
      var g = el("section", "sh-group"), list = groups[k];
      g.innerHTML = '<p class="sh-search-label">' + LABELS[k] + ' <span>' + list.length + "</span></p>" + list.slice(0, 4).map(function (r) { return item(r, q); }).join("");
      if (list.length > 4) {
        var more = el("button", "sh-more", "Show all " + list.length + " " + LABELS[k].toLowerCase()); more.type = "button";
        more.addEventListener("click", function () { more.insertAdjacentHTML("beforebegin", list.slice(4).map(function (r) { return item(r, q); }).join("")); more.remove(); });
        g.appendChild(more);
      }
      body.appendChild(g);
    });
  }

  function show(q) {
    if (!box) build();
    box.hidden = false; document.documentElement.classList.add("sh-search-open");
    if (q != null) input.value = q;
    setTimeout(function () { input.focus(); input.select(); }, 30);
    load(); if (input.value) { lastQ = ""; run(); }
  }
  function hide() { if (!box) return; box.hidden = true; document.documentElement.classList.remove("sh-search-open"); }

  document.addEventListener("click", function (e) { var t = e.target.closest("[data-sh-search]"); if (t) { e.preventDefault(); show(); } });
  // start downloading the index as soon as someone points at or touches the search button
  ["pointerenter", "touchstart", "focusin"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest("[data-sh-search]")) load(); }, {passive: true, capture: true});
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && box && !box.hidden) hide();
    else if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); show(); }
  });
  var m = location.search.match(/[?&]q=([^&]+)/);
  if (m) document.addEventListener("DOMContentLoaded", function () { show(decodeURIComponent(m[1].replace(/\+/g, " "))); });
  window.SHSearch = {open: show, close: hide};
})();
