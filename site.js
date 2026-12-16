// Obito site: Lagos clock, magnetic buttons, gentle entrances, the typing room.log, and the brief form.
(function () {
  var doc = document.documentElement;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // anything already on screen at load is shown at once (never a pale headline); the rest fades in on scroll
  document.querySelectorAll(".rv").forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.9) el.classList.add("on"); });
  doc.classList.add("js");

  // header border once scrolled
  var top = document.querySelector(".top");
  if (top) {
    var onScroll = function () { top.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  }

  // live Lagos clock
  var clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" });
    var tick = function () { var t = "Lagos " + fmt.format(new Date()); clocks.forEach(function (c) { c.textContent = t; }); };
    tick(); setInterval(tick, 20000);
  }

  // magnetic primary buttons (fine pointers only)
  if (!still && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".btn-p").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  // gentle, staggered entrances
  var rv = document.querySelectorAll(".rv");
  if (still || !("IntersectionObserver" in window)) {
    rv.forEach(function (el) { el.classList.add("on"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  }

  // room.log: types each proof line, then keeps the cursor blinking
  var log = document.querySelector("[data-log]");
  if (log) {
    var lines = [].slice.call(log.querySelectorAll("li"));
    var showAll = function () { lines.forEach(function (li) { li.classList.add("shown"); }); };
    if (still || !("IntersectionObserver" in window)) { showAll(); }
    else {
      var started = false;
      var typeLine = function (i) {
        if (i >= lines.length) { var c = document.createElement("span"); c.className = "caret"; c.setAttribute("aria-hidden", "true"); lines[lines.length - 1].lastElementChild.appendChild(c); return; }
        var li = lines[i], target = li.lastElementChild, full = target.innerHTML, text = target.textContent, n = 0;
        target.textContent = ""; li.classList.add("shown");
        var step = function () {
          n += 2; target.textContent = text.slice(0, n);
          if (n < text.length) setTimeout(step, 22); else { target.innerHTML = full; setTimeout(function () { typeLine(i + 1); }, 260); }
        };
        step();
      };
      var lo = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !started) { started = true; lo.disconnect(); typeLine(0); }
      }, { threshold: 0.35 });
      lo.observe(log);
    }
  }

  // the brief: chips plus two fields, sent as an email with everything filled in
  var EMAIL = "leslie@obitodontmiss.com";
  document.querySelectorAll("form.brief").forEach(function (f) {
    var err = f.querySelector(".err"), ok = f.querySelector(".ok");
    var pre = new URLSearchParams(location.search).get("need");
    if (pre) { var r = f.querySelector('input[name="need"][value="' + pre.replace(/"/g, "") + '"]'); if (r) r.checked = true; }
    var pick = function (n) { var c = f.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ""; };
    var val = function (n) { var el = f.elements[n]; return el ? el.value.trim() : ""; };
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = val("name"), proj = val("proj");
      if (!name || !proj) { err.textContent = "Add your name and your project so I know who to reply to."; (name ? f.elements.proj : f.elements.name).focus(); return; }
      err.textContent = "";
      var body = [
        "Name: " + name,
        "Project and X handle: " + proj,
        pick("need") ? "Looking for: " + pick("need") : "",
        pick("budget") ? "Budget: " + pick("budget") : "",
        pick("when") ? "Timeline: " + pick("when") : "",
        val("note") ? "\nWhat's going on: " + val("note") : ""
      ].filter(Boolean).join("\n");
      var subject = "Working together: " + proj;
      try { navigator.clipboard && navigator.clipboard.writeText(body); } catch (x) {}
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (ok) ok.classList.add("on");
    });
  });

  // short muted clips play only in view, and never for reduced motion
  document.querySelectorAll("video[data-auto]").forEach(function (v) {
    if (still || !("IntersectionObserver" in window)) { v.setAttribute("controls", ""); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { v.play().catch(function () { v.setAttribute("controls", ""); }); } else v.pause(); }); }, { threshold: 0.4 }).observe(v);
  });

  var y = document.querySelector("[data-year]"); if (y) y.textContent = new Date().getFullYear();
})();
