/* ============================================================
   OWNER: the outside addresses for the whole site live here and nowhere else.
   Paste the full address between the quotes. While a value is empty, every page
   shows a plain "coming soon" text in its place, never a link.
   ============================================================ */
var TINY_CROWN_LINKS = {
  discord: "/discord/", // our own page, discord/index.html: it holds the invite and forwards to it
  ballDropPlay: "",     // e.g. "https://play.google.com/store/apps/details?id=com.tinycrown.balldrop"
  contactForm: "https://formspree.io/f/xoewynlv", // the Tiny Crown form on formspree.io. While empty, forms say sending is not switched on
  captchaKey: "0x4AAAAAAHELl1P1TpI8aZxo",       // the PUBLIC site key of the Cloudflare Turnstile widget. Empty = no human check. The secret key belongs in Formspree's settings only, never in this file
  discordForm: ""       // the Discord bot's address for the same forms. Empty = off. To switch on: "https://crownling.tinycrownsupport.workers.dev/site-form", only once privacy.html with the Discord line is live
};

/* Turns each <span data-link="name" data-label="..." data-class="..."> into a link once its address is set.
   Without JavaScript the "coming soon" text simply stays. */
(function () {
  function apply(root) { // also window.tinyCrownLinks, for content added later (assets/panel.js)
  var nodes = root.querySelectorAll("[data-link]");
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    var url = TINY_CROWN_LINKS[el.getAttribute("data-link")];
    if (!url || (url.indexOf("https://") !== 0 && !/^\/[a-z]/.test(url))) continue;
    var a = document.createElement("a");
    a.href = url;
    a.rel = "noopener";
    if (el.getAttribute("data-link") === "discord") a.target = "_blank";
    a.textContent = el.getAttribute("data-label") || url;
    a.className = el.getAttribute("data-class") || "";
    el.parentNode.replaceChild(a, el);
  }
  }
  window.tinyCrownLinks = apply; apply(document);
})();
