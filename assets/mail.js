/* Other ways to send a prepared email, for browsers where a mailto link opens nothing.
   mailWays(box, href) fills `box` with "Gmail", "Outlook" and "Copy the email", all made from that one mailto address.
   On the page: <div data-mail-ways="id of the mailto link" hidden></div>. Without JavaScript the box stays hidden. */
function mailWays(box, href) {
  var q = href.indexOf("?"), to = decodeURIComponent(href.slice(7, q < 0 ? undefined : q)), part = { subject: "", body: "" };
  (q < 0 ? "" : href.slice(q + 1)).split("&").forEach(function (p) { var i = p.indexOf("="); part[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); });
  var s = encodeURIComponent(part.subject), b = encodeURIComponent(part.body), t = encodeURIComponent(to);
  box.textContent = "";
  function add(tag, text) { var el = document.createElement(tag); el.textContent = text; box.appendChild(el); return el; }
  add("p", "Nothing opened? Write it here instead:");
  [["Gmail", "https://mail.google.com/mail/?view=cm&fs=1&to=" + t + "&su=" + s + "&body=" + b],
   ["Outlook", "https://outlook.live.com/mail/0/deeplink/compose?to=" + t + "&subject=" + s + "&body=" + b]].forEach(function (w) {
    var a = add("a", w[0]); a.href = w[1]; a.target = "_blank"; a.rel = "noopener noreferrer"; a.className = "way web";
    a.setAttribute("aria-label", "Write it in " + w[0] + ", opens a new tab");
  });
  var copy = add("button", "Copy the email"), said = add("p", "");
  copy.type = "button"; copy.className = "way"; said.className = "said"; said.setAttribute("role", "status");
  copy.addEventListener("click", function () {
    var text = "To: " + to + "\nSubject: " + part.subject + "\n\n" + part.body.replace(/\r\n/g, "\n");
    function done(ok) { said.textContent = ok ? "Copied. Paste it into any email and send it to " + to : "Copying is blocked here. Please write to " + to; }
    function old() { // browsers without the clipboard interface
      var a = document.createElement("textarea"), ok = false; a.value = text; a.readOnly = true; a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      box.appendChild(a); a.select(); a.setSelectionRange(0, text.length);
      try { ok = document.execCommand("copy"); } catch (e) { }
      box.removeChild(a); copy.focus(); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, old); else old();
  });
  box.hidden = false;
}
document.querySelectorAll("[data-mail-ways]").forEach(function (box) {
  var a = document.getElementById(box.getAttribute("data-mail-ways")); if (a) mailWays(box, a.getAttribute("href"));
});
