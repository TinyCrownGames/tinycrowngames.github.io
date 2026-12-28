/* Sends the site's forms without a mail app. A form takes part with data-contact="contact", "report" or "playtest".
   They go to Formspree, which emails them to the studio (contactForm in links.js) and, once discordForm is set there,
   also to the studio's Discord bot. A message counts as sent when either one took it.
   With captchaKey set, every message needs a fresh Cloudflare Turnstile check. Formspree verifies it, so a script that
   skips this page gets nothing through. Its code loads only when someone starts using a form.
   No email address is stored in this website. */
(function () {
  var URL_ = (window.TINY_CROWN_LINKS || {}).contactForm || "", ready = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(URL_);
  var BOT = (window.TINY_CROWN_LINKS || {}).discordForm || "", bot = /^https:\/\/crownling\.tinycrownsupport\.workers\.dev\/site-form$/.test(BOT);
  var LOST = "The human check did not go through. Check your connection or ad blocker, then try again.";
  var KEY = (window.TINY_CROWN_LINKS || {}).captchaKey || "", api;
  function turnstile() { // loaded once, on first use; a failed load can be tried again
    return api = api || new Promise(function (yes, no) {
      var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
      s.onload = function () { window.turnstile ? yes() : no(); }; s.onerror = no; document.head.appendChild(s);
    }).catch(function () { api = null; throw 0; });
  }
  var MAIL = /^[^\s@<>,;:"()\[\]\\]+@[^\s@<>,;:"()\[\]\\]+\.[^\s@<>,;:"()\[\]\\]{2,}$/;
  var TAG = { contact: "Contact", report: "Problem", playtest: "Playtest sign-up" }; // subjects start with [one of these], so Gmail can filter them
  function play(el, from, to, ms, ease) { // a short entrance, where the browser can and motion is welcome
    if (el.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches) el.animate([from, to], { duration: ms, easing: ease || "ease-out", fill: "backwards" });
  }
  function rise(el) { play(el, { opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }, 250); }
  function setup(form) { // once per form; also window.tinyCrownForm, for a form added after the page loaded
    if (form.tinyCrownSet) return; form.tinyCrownSet = true;
    var note = form.querySelector("[role=status]"), send = form.querySelector("[type=submit]"), label = send.textContent, busy = false;
    var base = note.className;
    function say(text, field, look) { // look: "sent" is the big banner, "wait" is plain, anything else said is a problem
      note.textContent = ""; note.className = base; void note.offsetWidth; // so the entrance plays every time
      note.textContent = text; if (text && look !== "wait") note.className = base + (look === "sent" ? " sent" : " oops");
      if (text && look === "wait") rise(note);
      if (look === "sent") {
        for (var i = 0; i < 12; i++) { var c = document.createElement("i"), a = (i + .5) / 12 * Math.PI; c.setAttribute("aria-hidden", "true"); c.style.setProperty("--x", Math.round(-Math.cos(a) * (70 + i % 3 * 35)) + "px"); c.style.setProperty("--y", Math.round(-Math.sin(a) * (60 + i % 4 * 22) - 20) + "px"); c.style.setProperty("--d", i % 5 * 35 + "ms"); note.appendChild(c); }
        note.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      }
      if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
    }
    var pick = form.querySelector("select[data-hints]"), hint = pick && document.getElementById(pick.getAttribute("data-hints")), plain = hint && hint.textContent;
    function help() {
      if (!hint) return;
      var text = pick.selectedOptions[0].getAttribute("data-hint") || plain, news = text !== hint.textContent;
      hint.textContent = text; if (news) rise(hint);
    }
    if (pick) { pick.addEventListener("change", help); if (hint) hint.textContent = pick.selectedOptions[0].getAttribute("data-hint") || plain; } // the browser may bring back an earlier choice
    function name(text) { // the button's new label fades in; the button itself stays
      var s = document.createElement("span"); s.textContent = text; send.textContent = ""; send.appendChild(s); play(s, { opacity: 0 }, { opacity: 1 }, 250);
    }
    var box = null, widget = null, token = "", waiting = false, broken = false, eager = false; // eager: Send was pressed before the check was done
    function check() { // puts the human check above the button
      if (!KEY || widget !== null || waiting) return; waiting = true;
      if (!box) { box = document.createElement("div"); box.className = "human"; box.style.animation = "none"; send.parentNode.insertBefore(box, send); } // it pops once it has something in it
      turnstile().then(function () {
        broken = false; widget = window.turnstile.render(box, { sitekey: KEY, theme: "dark", size: box.clientWidth < 300 ? "compact" : "flexible", action: form.getAttribute("data-contact"),
          callback: function (t) { token = t; broken = false; if (/human check/.test(note.textContent)) say(""); if (eager) { eager = false; form.requestSubmit ? form.requestSubmit() : send.click(); } },
          "expired-callback": function () { token = ""; }, "error-callback": function () { token = ""; broken = true; if (eager) { eager = false; say(LOST); } return true; } });
        play(box, { opacity: 0, scale: ".55" }, { opacity: 1, scale: "1" }, 350, "cubic-bezier(.34,1.56,.64,1)");
      }).catch(function () { broken = true; if (eager) { eager = false; say(LOST); } }).then(function () { waiting = false; });
    }
    form.addEventListener("focusin", check);
    form.noValidate = true; // the messages below replace the browser's own
    form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); if (busy) return;
      var f = form.elements, email = f.email.value.trim();
      form.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
      if (pick && !pick.value) return say("Pick what it is about first.", pick);
      if (f.message && f.message.required && !f.message.value.trim()) return say("Write your message first, in a line or two.", f.message);
      if (!MAIL.test(email)) return say(email ? "That email address does not look complete." : "Add your email address, so we can reply.", f.email);
      if (f.age && !f.age.checked) return say("The test is for players aged 13 and over. Tick the box if that is you.", f.age);
      if (!ready) return say("Sending is not switched on yet. Please come back soon.");
      if (KEY && !token) { if (broken && widget !== null) window.turnstile.reset(widget); eager = true; check(); return say("One moment. Your message goes out as soon as the human check above the button is done.", null, "wait"); }
      if (f._gotcha.value) return say("Sent."); // a field people cannot see: only robots fill it in
      var data = new FormData(form), about = [data.get("game"), data.get("topic")].filter(Boolean).join(": "); data.set("email", email); data.delete("_gotcha"); data.set("form", form.getAttribute("data-contact"));
      data.set("subject", "[" + TAG[form.getAttribute("data-contact")] + "] " + (about || "Website"));
      var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
      busy = true; send.setAttribute("aria-disabled", "true"); send.style.minWidth = send.offsetWidth + "px"; name("Sending"); say("");
      var opts = { method: "POST", credentials: "omit", referrerPolicy: "strict-origin", signal: stop ? stop.signal : undefined }, extra = Promise.resolve(false);
      if (bot) { // the bot refuses unknown fields, so only these go
        var out = {}; ["form", "topic", "game", "device", "message", "email", "age"].forEach(function (k) { var v = String(data.get(k) || "").trim(); if (v) out[k] = v; });
        extra = fetch(BOT, Object.assign({}, opts, { headers: { "Content-Type": "application/json" }, body: JSON.stringify(out) })).then(function (r) { return r.ok; }, function () { return false; });
      }
      fetch(URL_, { method: "POST", body: data, headers: { Accept: "application/json" }, credentials: "omit", referrerPolicy: "strict-origin", signal: stop ? stop.signal : undefined })
        .catch(function () { return { ok: false, status: 0 }; })
        .then(function (r) { return r.ok ? r : extra.then(function (ok) { return ok ? { ok: true } : r; }); })
        .then(function (r) {
          if (r.ok) { form.reset(); help(); say(form.getAttribute("data-contact") === "playtest" ? "You are on the list. We will email your invite to " + email + " when the test opens on Google Play. Check your spam folder too." : "Sent. We will reply to " + email + ".", null, "sent"); }
          else if (r.status === 429) say("A lot of messages came in just now. Please try again later. Your text is still here.");
          else if (r.status === 422) say("Please check your email address and try again.", f.email);
          else throw 0;
        })
        .catch(function () { say("That did not go through. Check your connection and try again. Your text is still here."); })
        .then(function () { clearTimeout(timer); busy = false; if (widget !== null) { token = ""; window.turnstile.reset(widget); } // each check is good for one message
        send.removeAttribute("aria-disabled"); send.style.minWidth = ""; name(label); });
    });
  }
  window.tinyCrownForm = setup;
  document.querySelectorAll("form[data-contact]").forEach(setup);
})();
