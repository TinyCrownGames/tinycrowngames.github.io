/* Buttons on the game and contact pages pop in when they come into view and out when they leave it.
   The looks are in style.css (.pops). Without this file, or with reduced motion, they are simply there. */
(function () {
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var eye = new IntersectionObserver(function (seen) {
    seen.filter(function (x) { return x.isIntersecting; }).forEach(function (x, i) { x.target.style.setProperty("--wait", i * 80 + 60 + "ms"); });
    seen.forEach(function (x) { x.target.classList.toggle("in", x.isIntersecting); });
  });
  document.querySelectorAll("main .btn, main .pill, main .signup-other a").forEach(function (b) { b.classList.add("pops"); eye.observe(b); });
})();
