/* Help and the playtest sign-up open over whatever page you are on. Each has one source, its own page (help.html,
   playtest.html): the [data-panel] element is fetched from this site and shown in a <dialog>. A link marked
   data-panel-open, with the real page as its href, opens it; without this file, or if anything fails, the link just goes there.
   Load after links.js and contact.js. Looks: panel.css. */
(function () {
  var ROOT = new URL("../", document.currentScript.src); // the site root, from any folder and from the 404 page
  var OUT = "cubic-bezier(.16,1,.3,1)", POP = "cubic-bezier(.34,1.56,.64,1)";
  var can = !!(window.HTMLDialogElement && HTMLDialogElement.prototype.showModal && window.fetch && window.DOMParser);
  function still() { return matchMedia("(prefers-reduced-motion:reduce)").matches; }
  function path(u) { return u.pathname.replace(/\/index\.html$/, "/"); }
  function here(u) { return u.origin === location.origin && path(u) === path(location); }
  function all(el, s) { return Array.prototype.slice.call(el.querySelectorAll(s)); }

  /* ---------- Back closes what is on top ---------- */
  // Something laid over the page adds one history entry at the same address. Back takes it off and closes that thing;
  // closing it any other way takes the entry off too. window.tinyCrownBack: the home page's game view uses it as well.
  var layers = [], going = [], waiting = [];
  function push(close) {
    var layer = { close: close };
    layers.push(layer);
    function add() {
      if (layers.indexOf(layer) < 0) return;
      history.scrollRestoration = "manual"; // Back must not move the page under it
      history.pushState({ tinyCrown: layers.indexOf(layer) + 1 }, ""); layer.added = true;
    }
    if (going.length) waiting.push(add); else add(); // an entry is still on its way out
    return layer;
  }
  function drop(layer, after) { // closed by other means
    var i = layers.indexOf(layer);
    if (i >= 0) layers.splice(i, 1);
    if (i < 0 || !layer.added) { if (after) after(); return; }
    going.push(after); history.back();
  }
  addEventListener("popstate", function (e) {
    if (going.length) { // our own history.back()
      var after = going.shift(); if (!layers.length) history.scrollRestoration = "auto"; if (after) after();
      if (!going.length) waiting.splice(0).forEach(function (add) { add(); });
      return;
    }
    var depth = (e.state && e.state.tinyCrown) || 0;
    while (layers.length > depth) layers.pop().close();
    if (!depth) history.scrollRestoration = "auto";
  });
  if (history.state && history.state.tinyCrown) history.replaceState(null, ""); // reloaded with something open
  window.tinyCrownBack = { push: push, drop: drop };

  /* ---------- the content ---------- */
  function unfold(box) { // answers fold away and unfold; a second click on the way turns them round
    all(box, "details").forEach(function (d) {
      var p = d.querySelector("p"), a;
      d.open = false;
      d.querySelector("summary").addEventListener("click", function (e) {
        if (still() || !p.animate) return;
        e.preventDefault();
        var open = !d.open || d.classList.contains("shut"), at = d.open ? p.offsetHeight : 0, see = d.open ? getComputedStyle(p).opacity : 0;
        if (a) a.cancel();
        d.open = true; d.classList.toggle("shut", !open); p.style.overflow = "hidden";
        var full = p.offsetHeight, up = { height: "0px", paddingBottom: "0px", opacity: 0 };
        a = p.animate([at ? { height: at + "px", opacity: see } : up, open ? { height: full + "px", opacity: 1 } : up], { duration: open ? 380 : 220, easing: open ? OUT : "ease-in" });
        a.onfinish = function () { a = null; p.style.overflow = ""; if (!open) d.open = false; d.classList.remove("shut"); };
      });
    });
  }
  all(document, "[data-panel]").forEach(unfold); // help.html itself

  var pages = {}, nodes = {};
  function load(url) { // the page's panel content, fetched once
    var key = path(url);
    return pages[key] || (pages[key] = fetch(url.href.split("#")[0], { credentials: "same-origin" }).then(function (r) {
      var base = r.url || url.href;
      if (!r.ok || new URL(base).origin !== location.origin) throw 0;
      return r.text().then(function (text) {
        var found = new DOMParser().parseFromString(text, "text/html").querySelector("[data-panel]");
        if (!found) throw 0;
        return { el: found, base: base, key: key };
      });
    }).catch(function (e) { delete pages[key]; throw e; }));
  }
  function build(page) {
    var el = document.importNode(page.el, true);
    all(el, "noscript,script").forEach(function (x) { x.remove(); });
    all(el, "a[href]").forEach(function (a) { var to = a.getAttribute("href"); if (to.charAt(0) !== "#") a.href = new URL(to, page.base).href; });
    el.hidden = true; sheet.appendChild(el);
    if (window.tinyCrownLinks) window.tinyCrownLinks(el);
    if (window.tinyCrownForm) all(el, "form[data-contact]").forEach(window.tinyCrownForm);
    unfold(el);
    return el;
  }

  /* ---------- the panel ---------- */
  var dlg, veil, sheet, shut, opener = null, layer = null, closing = null, was = null, asked = 0;
  function make() {
    dlg = document.createElement("dialog"); dlg.className = "pn-dialog";
    dlg.innerHTML = '<div class="pn-veil"></div><div class="pn-sheet"><button type="button" class="pn-close" autofocus><span>Close</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button></div>';
    veil = dlg.firstChild; sheet = dlg.lastChild; shut = sheet.firstChild;
    dlg.insertBefore(guard(true), veil); dlg.appendChild(guard(false));
    veil.addEventListener("click", function () { close(); });
    shut.addEventListener("click", function () { close(); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); }); // Android's back gesture
    dlg.addEventListener("close", function () { if (!dlg.open && was) { drop(layer); layer = null; done(); } }); // the browser closed it itself
    dlg.addEventListener("keydown", function (e) { // the page behind hears nothing; Escape shuts only the panel
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); close(); }
    });
    document.body.appendChild(dlg);
  }
  // Tab stays in the panel: it wraps at both ends, and comes back if it was nowhere in particular.
  // Browsers differ in what Tab stops at (Safari passes over links), so the ends do not rely on that: an unseen
  // stop before and after everything hands the focus to the other end.
  function guard(first) {
    var g = document.createElement("span"); g.className = "pn-guard"; g.tabIndex = 0; g.setAttribute("aria-hidden", "true");
    g.addEventListener("focus", function () { var f = stops(); if (f.length) f[first ? f.length - 1 : 0].focus(); });
    return g;
  }
  function stops() {
    return all(sheet, "a[href],button,summary,input,select,textarea,[tabindex]").filter(function (x) {
      return x.tabIndex >= 0 && !x.disabled && !(x.type === "radio" && !x.checked) && x.getClientRects().length && !x.closest("[hidden],details:not([open])>:not(summary)");
    });
  }
  document.addEventListener("keydown", function (e) { // capture: the dialog itself lets no key go further
    if (e.key !== "Tab" || !dlg || !dlg.open) return;
    var f = stops(), at = document.activeElement, edge = e.shiftKey ? f[0] : f[f.length - 1];
    if (!f.length || (at !== edge && at !== dlg && at !== sheet && dlg.contains(at))) return;
    e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus();
  }, true);
  document.addEventListener("keyup", function (e) { // in case focus still slipped out to the page
    if (e.key === "Tab" && dlg && dlg.open && !closing && !dlg.contains(document.activeElement)) shut.focus();
  }, true);
  function lock() { // the page behind neither scrolls nor jumps sideways
    var h = document.documentElement, gap = innerWidth - h.clientWidth;
    was = [h.style.overflow, document.body.style.paddingRight];
    h.style.overflow = "hidden"; if (gap > 0) document.body.style.paddingRight = gap + "px";
  }
  function aside() { // where the sheet waits: below on a phone, to the right on a wide screen
    return matchMedia("(min-width:900px)").matches ? "translateX(108%) rotate(5deg)" : "translateY(104%) rotate(4deg)";
  }
  function follow(el) { // what is on the sheet follows it in, one after the other. A form answer keeps its own entrance
    if (still() || !el.animate) return;
    all(el, ".pn-title,.lead,details,h2,fieldset,.field,.tick,.send,.note:not(.sent,.oops),.addr,.other p").forEach(function (x, i) {
      x.animate([{ opacity: 0, translate: "0 22px" }, { opacity: 1, offset: .5 }, { opacity: 1, translate: "0 0" }], { duration: 320, delay: 110 + Math.min(i, 10) * 22, easing: POP, fill: "backwards" });
    });
  }
  function show(page, from) {
    if (!dlg) make();
    if (closing) { closing.onfinish = null; done(true); }
    var el = nodes[page.key] || (nodes[page.key] = build(page));
    Object.keys(nodes).forEach(function (k) { nodes[k].hidden = k !== page.key; }); // the others stay, so what was typed does too
    all(el, "a[href]:not([data-panel-open])").forEach(function (a) { // another page opens in its own tab, so a half-written message is not lost
      var u = new URL(a.href);
      if (here(u) && !u.hash) a.removeAttribute("target"); else { a.target = "_blank"; a.rel = "noopener"; }
    });
    var title = el.querySelector(".pn-title"); if (title) dlg.setAttribute("aria-labelledby", title.id);
    var fresh = !dlg.open;
    if (fresh) { opener = from; lock(); dlg.showModal(); layer = push(function () { layer = null; close(); unhash(); }); }
    sheet.scrollTop = 0; shut.focus({ preventScroll: true });
    if (fresh && !still() && sheet.animate) {
      veil.animate([{ opacity: 0 }, { opacity: .86 }], { duration: 300, fill: "backwards" });
      sheet.animate([{ transform: aside() }, { transform: "none" }], { duration: 620, easing: OUT });
    }
    follow(el);
  }
  function open(url, from) {
    url = new URL(url, ROOT);
    if (!can) return location.assign(url.href);
    var n = ++asked;
    load(url).then(function (page) { if (n === asked) show(page, from); }, function () { if (n === asked) location.assign(url.href); });
  }
  function unhash() { // /#help opened it: tidy the address, so the same link works again
    if (location.hash === "#help") history.replaceState(history.state, "", location.pathname + location.search);
  }
  function close(then) { // then: what to do instead of going back to the link that opened it
    asked++;
    if (!dlg || !dlg.open || closing) return;
    var l = layer; layer = null; if (l) drop(l, unhash);
    if (still() || !sheet.animate) return done(false, then);
    veil.animate([{ opacity: .86 }, { opacity: 0 }], { duration: 320, fill: "forwards" });
    closing = sheet.animate([{ transform: "none" }, { transform: aside() }], { duration: 340, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" });
    closing.onfinish = function () { done(false, then); };
  }
  function done(quiet, then) {
    closing = null;
    if (dlg.getAnimations) dlg.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    if (dlg.open) dlg.close();
    if (was) { document.documentElement.style.overflow = was[0]; document.body.style.paddingRight = was[1]; was = null; }
    document.dispatchEvent(new CustomEvent("panelclose"));
    if (quiet) return;
    if (then) then(); else if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }
  window.tinyCrownPanel = { isOpen: function () { return !!(dlg && dlg.open); } };

  /* ---------- links ---------- */
  function toForm() { // a link to the page already behind the panel: go to its form, keep what is written there
    var form = document.querySelector("main form[data-contact]"), field = form && form.querySelector("select,input:not([type=hidden]):not([tabindex='-1']),textarea");
    if (!field) { field = document.querySelector("main"); if (field) field.tabIndex = -1; }
    if (field) field.focus();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var url = new URL(a.href, location.href), inside = !!(dlg && dlg.contains(a));
    if (inside && here(url) && !url.hash) { e.preventDefault(); close(toForm); return; }
    if (!a.hasAttribute("data-panel-open") || !can || url.origin !== location.origin) return;
    e.preventDefault();
    if (!inside && here(url)) { var title = document.querySelector("main .pn-title"); if (title) { title.tabIndex = -1; title.focus(); } return; } // its own page: nothing to lay over it
    open(url.href, inside ? opener : a);
  });
  function early(e) { // fetched as soon as the link is pointed at, so it opens at once
    var a = e.target.closest && e.target.closest("a[data-panel-open]");
    if (!a || !can) return;
    var url = new URL(a.href, location.href);
    if (url.origin === location.origin && !here(url)) load(url).catch(function () { });
  }
  ["pointerover", "focusin", "touchstart"].forEach(function (n) { document.addEventListener(n, early, { passive: true }); });

  // the old address of Help on the home page
  function fromHash() { if (location.hash === "#help" && path(location) === path(ROOT)) open("help.html", null); }
  addEventListener("hashchange", fromHash);
  fromHash();
})();
