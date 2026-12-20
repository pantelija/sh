/* Straps We Recommend: rotating strap cards for category pages.
 *
 * A page opts in with an empty container:
 *   <section id="strap-picks" hidden> ... <div data-strap-picks="leather"></div> ... </section>
 *
 * Data lives in data/straps.json, and is loaded from data/straps.js (a copy wrapped
 * in window.STRAP_PICKS so it also works when a page is opened as a local file):
 *   pages[category].show   how many cards to show (2 or 3; also sets the layout)
 *   pages[category].fixed  optional list of strap ids that always show first (paid slots)
 *   straps[]               every strap, tagged with the categories it can appear on
 *
 * On each visit the script shows the fixed straps first, then fills the remaining
 * slots at random from the active straps tagged for that category. If a page has
 * no straps, the section stays hidden.
 */
(function () {
  "use strict";

  var DATA_URL = "data/straps.json";

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function strapLink(strap, category, isPaid, className) {
    var a = el("a", className);
    a.href = strap.url;
    // Links to other sites open in a new tab. A link to one of our own pages,
    // such as a review ("r006"), opens normally and is followed by search engines.
    if (/^https?:\/\//.test(strap.url)) {
      a.target = "_blank";
      a.rel = isPaid ? "sponsored noopener" : "noopener nofollow";
    }
    a.setAttribute("data-lta-event", "category " + category + " strap pick " + (strap.brand || strap.name));
    return a;
  }

  function buildCard(strap, category, isPaid) {
    var card = el("article", "strap-card");
    var badge = isPaid ? "Sponsored" : strap.badge;
    if (badge) card.appendChild(el("span", "strap-badge", badge));

    var hasLink = Boolean(strap.url);

    var photo = hasLink ? strapLink(strap, category, isPaid, "strap-photo") : el("div", "strap-photo");
    var img = document.createElement("img");
    img.src = strap.image;
    img.alt = strap.alt || strap.name;
    img.loading = "lazy";
    if (strap.focus) img.style.objectPosition = strap.focus;
    img.onerror = function () { this.remove(); };
    photo.appendChild(img);
    card.appendChild(photo);

    var body = el("div", "strap-body");
    if (strap.brand) body.appendChild(el("p", "strap-brand", strap.brand));

    var title = el("h3", "strap-name");
    if (hasLink) {
      var titleLink = strapLink(strap, category, isPaid);
      titleLink.textContent = strap.name;
      title.appendChild(titleLink);
    } else {
      title.textContent = strap.name;
    }
    body.appendChild(title);

    var punchline = (strap.punchlines && strap.punchlines[category]) || strap.punchline;
    if (punchline) body.appendChild(el("p", "strap-comment", punchline));

    var specs = el("ul", "strap-specs");
    [["Ships from", strap.shipsFrom], ["Price", strap.price]].forEach(function (pair) {
      if (!pair[1]) return;
      var li = el("li");
      li.appendChild(el("span", null, pair[0]));
      li.appendChild(document.createTextNode(pair[1]));
      specs.appendChild(li);
    });
    if (specs.children.length) body.appendChild(specs);

    card.appendChild(body);
    return card;
  }

  function pickStraps(data, category) {
    var settings = (data.pages && data.pages[category]) || {};
    var show = settings.show || 3;
    var byId = {};
    data.straps.forEach(function (s) { byId[s.id] = s; });

    var chosen = [];
    var paid = {};
    (settings.fixed || []).forEach(function (id) {
      var s = byId[id];
      if (s && s.active !== false && chosen.length < show) {
        chosen.push(s);
        paid[id] = true;
      }
    });

    var candidates = data.straps.filter(function (s) {
      return s.active !== false && !paid[s.id] && (s.categories || []).indexOf(category) !== -1;
    });
    chosen = chosen.concat(shuffle(candidates).slice(0, show - chosen.length));

    return { straps: chosen, paid: paid, show: show };
  }

  // The same picks again, as a compact list under the category filters
  // ("Our picks"). Skipped when the sidebar already holds an ad (.sidebar-banner).
  function renderSidebar(picked, category) {
    var filters = document.querySelector(".category-filters .filters");
    if (!filters || document.querySelector(".category-filters .sidebar-banner")) return;
    if (filters.querySelector(".sidebar-picks")) return;

    var box = el("div", "sidebar-picks");
    box.appendChild(el("p", "sp-label", "Our picks"));
    picked.straps.forEach(function (strap) {
      var isPaid = Boolean(picked.paid[strap.id]);
      var item;
      if (strap.url) {
        item = el("a", "sp-item");
        item.href = strap.url;
        if (/^https?:\/\//.test(strap.url)) {
          item.target = "_blank";
          item.rel = isPaid ? "sponsored noopener" : "noopener nofollow";
        }
        item.setAttribute("data-lta-event", "category " + category + " sidebar pick " + (strap.brand || strap.name));
      } else {
        item = el("div", "sp-item");
      }
      var photo = el("span", "sp-photo");
      var img = document.createElement("img");
      img.src = strap.image;
      img.alt = "";
      img.loading = "lazy";
      if (strap.focus) img.style.objectPosition = strap.focus;
      img.onerror = function () { this.remove(); };
      photo.appendChild(img);
      item.appendChild(photo);

      var text = el("span", "sp-text");
      if (strap.brand) text.appendChild(el("span", "sp-brand", strap.brand));
      text.appendChild(el("span", "sp-name", strap.name));
      if (strap.price) text.appendChild(el("span", "sp-price", strap.price));
      item.appendChild(text);
      box.appendChild(item);
    });
    filters.appendChild(box);
  }

  function render(container, data) {
    var category = container.getAttribute("data-strap-picks");
    var picked = pickStraps(data, category);
    if (!picked.straps.length) return;

    container.classList.add("strap-row", picked.show === 2 ? "strap-row-2" : "strap-row-3");
    picked.straps.forEach(function (strap) {
      container.appendChild(buildCard(strap, category, Boolean(picked.paid[strap.id])));
    });
    renderSidebar(picked, category);

    var section = container.closest("section");
    if (section) {
      section.hidden = false;
      // Point the hero "See our picks" button here. Its HTML link goes to the
      // reviews, so it still works if this section never appears.
      document.querySelectorAll('.category-jump a[href="#reviewed-straps"]').forEach(function (a) {
        a.setAttribute("href", "#" + section.id);
      });
    }
  }

  // Used by all-recommended.html (the debug page) to draw cards the same way.
  window.StrapPicks = { buildCard: buildCard };

  function init() {
    var containers = document.querySelectorAll("[data-strap-picks]");
    if (!containers.length) return;
    // data/straps.js sets window.STRAP_PICKS. It works when a page is opened
    // as a local file too, where browsers block fetch() of the JSON file.
    if (window.STRAP_PICKS) {
      containers.forEach(function (c) { render(c, window.STRAP_PICKS); });
      return;
    }
    fetch(DATA_URL, { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        containers.forEach(function (c) { render(c, data); });
      })
      .catch(function () { /* leave the section hidden */ });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
