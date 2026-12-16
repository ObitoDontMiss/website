// "Start" flow: any element with data-start="<service>" opens a short form.
// Contact order (GotMotion, 7 Dec 2026): email first, then X, then Telegram, WhatsApp last.
// Sending opens an email with the brief filled in; the other routes copy the brief first.
(function () {
  var WA = "2349032991927";
  var EMAIL = "obitoisleslie004@gmail.com";
  var TG = "ObitoDontMiss"; // Telegram username without @; empty hides every Telegram button
  var services = ["Content Engine: free trial", "Content Engine: founding plan", "Content Engine: handover", "Free X presence check", "Free community check", "Community launch sprint", "Community growth", "AMA and Space recaps", "DontMiss Guard (Telegram)", "Free Telegram check", "AI data work", "Not sure yet"];
  var d = document.createElement("dialog");
  d.setAttribute("aria-labelledby", "st-title");
  d.innerHTML =
    '<div class="dlg">' +
    '<button class="x" type="button" aria-label="Close">&times;</button>' +
    '<div class="brief"><h2 id="st-title">Let\'s get you started</h2>' +
    '<p class="mu">Five quick answers. Sending opens an email to me with your brief filled in. Prefer X? Your brief is copied so you can paste it in a DM.</p>' +
    '<form novalidate>' +
    '<div class="field"><label for="st-svc">What you\'d like</label><select id="st-svc" name="svc"></select></div>' +
    '<div class="field"><label for="st-name">Your name</label><input id="st-name" name="name" autocomplete="name" required></div>' +
    '<div class="field"><label for="st-proj">Project or company, and its X handle</label><input id="st-proj" name="proj" placeholder="e.g. Harbor, @harbor_fi" required></div>' +
    '<div class="field"><label for="st-when">Anything coming up, and when?</label><input id="st-when" name="when" placeholder="e.g. token launch in February"></div>' +
    '<div class="field"><label for="st-goal">What would you like to change?</label><textarea id="st-goal" name="goal" placeholder="e.g. our posts get a few hundred views on 20K followers"></textarea></div>' +
    '<div class="cta" style="margin-top:6px"><button class="btn" type="submit" data-via="email">Send by email</button>' +
    '<button class="btn ghost" type="submit" data-via="x">Send on X</button>' +
    '<button class="btn ghost" type="submit" data-via="tg" data-tg-only>Send on Telegram</button></div>' +
    '<p class="small" style="margin-top:8px">Or <a href="#" data-via-link="wa">send it on WhatsApp</a>.</p>' +
    '<p class="small st-err" role="alert" style="margin-top:10px"></p>' +
    '</form></div>' +
    '<div class="next" aria-live="polite"><h2>Brief sent. Here\'s what happens next</h2><ol>' +
    '<li>I reply within 24 hours, usually much sooner, wherever you sent it.</li>' +
    '<li>For a paid package, a short call (about 20 minutes) on what you\'re launching and who approves the work.</li>' +
    '<li>You get a written scope with your options and prices in one message.</li>' +
    '<li>Paid work starts once the invoice is paid, in USDC or USDT. The wallet address is only ever on that invoice, and I\'ll never send one to you unprompted.</li>' +
    '</ol><p class="small st-fallback">Nothing opened? Email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a> or DM <a href="https://x.com/ObitoDontMiss" target="_blank" rel="noopener">@ObitoDontMiss</a> on X. Your brief is copied, ready to paste.</p>' +
    '<div class="cta"><button class="btn ghost st-close" type="button">Back to the site</button></div></div>' +
    '</div>';
  document.body.appendChild(d);
  var sel = d.querySelector("#st-svc");
  services.forEach(function (s) { var o = document.createElement("option"); o.textContent = s; sel.appendChild(o); });
  var brief = d.querySelector(".brief"), next = d.querySelector(".next"), err = d.querySelector(".st-err");
  function open(svc) {
    brief.style.display = ""; next.classList.remove("on"); err.textContent = "";
    if (svc && services.indexOf(svc) >= 0) sel.value = svc;
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    setTimeout(function () { d.querySelector("#st-name").focus(); }, 30);
  }
  function close() { if (d.close) d.close(); else d.removeAttribute("open"); }
  d.querySelector(".x").addEventListener("click", close);
  d.querySelector(".st-close").addEventListener("click", close);
  d.addEventListener("click", function (e) { if (e.target === d) close(); });
  var via = "email";
  d.querySelectorAll("[data-via]").forEach(function (b) { b.addEventListener("click", function () { via = b.getAttribute("data-via"); }); });
  d.querySelector("[data-via-link]").addEventListener("click", function (e) { e.preventDefault(); via = "wa"; d.querySelector("form").requestSubmit ? d.querySelector("form").requestSubmit() : d.querySelector("form").dispatchEvent(new Event("submit", {cancelable: true})); });
  function copy(t) { try { if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (x) {} }
  d.querySelector("form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, name = f.name.value.trim(), proj = f.proj.value.trim();
    if (!name || !proj) { err.textContent = "Please add your name and your project so I know who I'm talking to."; via = "email"; return; }
    var lines = ["Hi Leslie, I'd like to start: " + f.svc.value, "", "Name: " + name, "Project: " + proj];
    if (f.when.value.trim()) lines.push("Coming up: " + f.when.value.trim());
    if (f.goal.value.trim()) lines.push("What we'd like to change: " + f.goal.value.trim());
    lines.push("", "(Sent from your website)");
    var text = lines.join("\n");
    copy(text);
    if (via === "email") location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(f.svc.value + ": " + proj) + "&body=" + encodeURIComponent(text);
    else if (via === "x") window.open("https://x.com/ObitoDontMiss", "_blank", "noopener");
    else if (via === "tg" && TG) window.open("https://t.me/" + TG, "_blank", "noopener");
    else window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    via = "email";
    brief.style.display = "none"; next.classList.add("on");
  });
  // Telegram buttons stay hidden until a username is set above
  document.querySelectorAll("[data-tg]").forEach(function (a) { if (TG) { a.href = "https://t.me/" + TG; a.hidden = false; } });
  d.querySelectorAll("[data-tg-only]").forEach(function (b) { if (!TG) b.style.display = "none"; });
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-start]");
    if (t) { e.preventDefault(); open(t.getAttribute("data-start")); }
  });
  if (location.hash === "#start") open("");
})();
