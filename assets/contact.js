/* Sends the site's forms without a mail app. A form takes part with data-contact="contact", "report" or "playtest".
   They go to Formspree, which emails them to the studio (contactForm in links.js) and, once discordForm is set there,
   also to the studio's Discord bot. A message counts as sent when either one took it.
   No email address is stored in this website. */
(function () {
  var URL_ = (window.TINY_CROWN_LINKS || {}).contactForm || "", ready = /^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(URL_);
  var BOT = (window.TINY_CROWN_LINKS || {}).discordForm || "", bot = /^https:\/\/crownling\.tinycrownsupport\.workers\.dev\/site-form$/.test(BOT);
  var MAIL = /^[^\s@<>,;:"()\[\]\\]+@[^\s@<>,;:"()\[\]\\]+\.[^\s@<>,;:"()\[\]\\]{2,}$/;
  var TAG = { contact: "Contact", report: "Problem", playtest: "Playtest sign-up" }; // subjects start with [one of these], so Gmail can filter them
  document.querySelectorAll("form[data-contact]").forEach(function (form) {
    var note = form.querySelector("[role=status]"), send = form.querySelector("[type=submit]"), label = send.textContent, busy = false;
    function say(text, field) { note.textContent = text; if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); } }
    var pick = form.querySelector("select[data-hints]"), hint = pick && document.getElementById(pick.getAttribute("data-hints")), plain = hint && hint.textContent;
    function help() { if (hint) hint.textContent = pick.selectedOptions[0].getAttribute("data-hint") || plain; }
    if (pick) { pick.addEventListener("change", help); help(); } // the browser may bring back an earlier choice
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
      if (f._gotcha.value) return say("Sent."); // a field people cannot see: only robots fill it in
      var data = new FormData(form), about = [data.get("game"), data.get("topic")].filter(Boolean).join(": "); data.set("email", email); data.delete("_gotcha"); data.set("form", form.getAttribute("data-contact"));
      data.set("subject", "[" + TAG[form.getAttribute("data-contact")] + "] " + (about || "Website"));
      var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
      busy = true; send.setAttribute("aria-disabled", "true"); send.textContent = "Sending"; say("");
      var opts = { method: "POST", credentials: "omit", referrerPolicy: "strict-origin", signal: stop ? stop.signal : undefined }, extra = Promise.resolve(false);
      if (bot) { // the bot refuses unknown fields, so only these go
        var out = {}; ["form", "topic", "game", "device", "message", "email", "age"].forEach(function (k) { var v = String(data.get(k) || "").trim(); if (v) out[k] = v; });
        extra = fetch(BOT, Object.assign({}, opts, { headers: { "Content-Type": "application/json" }, body: JSON.stringify(out) })).then(function (r) { return r.ok; }, function () { return false; });
      }
      fetch(URL_, { method: "POST", body: data, headers: { Accept: "application/json" }, credentials: "omit", referrerPolicy: "strict-origin", signal: stop ? stop.signal : undefined })
        .catch(function () { return { ok: false, status: 0 }; })
        .then(function (r) { return r.ok ? r : extra.then(function (ok) { return ok ? { ok: true } : r; }); })
        .then(function (r) {
          if (r.ok) { form.reset(); help(); say("Sent. We will reply to " + email + "."); }
          else if (r.status === 429) say("A lot of messages came in just now. Please try again later. Your text is still here.");
          else if (r.status === 422) say("Please check your email address and try again.", f.email);
          else throw 0;
        })
        .catch(function () { say("That did not go through. Check your connection and try again. Your text is still here."); })
        .then(function () { clearTimeout(timer); busy = false; send.removeAttribute("aria-disabled"); send.textContent = label; });
    });
  });
})();
