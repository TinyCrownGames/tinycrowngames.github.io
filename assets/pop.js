/* Buttons on the game and contact pages pop in, and the blocks around them rise in, when they come into view; both go out
   when they leave it. The looks are in style.css (.pops, .rises). Without this file, or with reduced motion, all is simply there. */
(function () {
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var eye = new IntersectionObserver(function (seen) {
    var n = 0;
    seen.forEach(function (x) {
      var on = x.isIntersecting, row = x.target.classList.contains("shots"); // the screenshot row is watched as one, so a swipe hides nothing
      (row ? Array.prototype.slice.call(x.target.children) : [x.target]).forEach(function (el) {
        if (on && !el.classList.contains("in")) el.style.setProperty("--wait", Math.min(n++, 5) * 70 + (el.classList.contains("pops") ? 40 : 0) + "ms");
        if (!on) el.style.setProperty("--dy", x.boundingClientRect.top < 0 ? "-24px" : "24px"); // wait on the side it left by
        el.classList.toggle("in", on);
        if (on) el.classList.add("was");
      });
    });
  }, { rootMargin: "24px 0px" }); // as far as a hidden block sits from its place
  function watch(all, look) { document.querySelectorAll(all).forEach(function (el) { el.classList.add(look); eye.observe(el); }); }
  watch(".game-head .icon, .game-head .eyebrow, .game-head h1, .tagline, .hero-art, .prose h2, .prose p, .prose li, .side h2, .facts > div, .signup, .sec-title, .cost > div, .reach > h1, .reach > p, .reach > .form", "rises");
  watch("main .btn, main .pill", "pops");
  document.querySelectorAll(".shots").forEach(function (row) { Array.prototype.forEach.call(row.children, function (i) { i.classList.add("rises"); }); eye.observe(row); });
})();
