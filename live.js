// Live openings (16 Dec 2026): plays a short scene in the hero card, message by message, then starts again.
// The page itself holds the finished scene, so with no JavaScript or reduced motion visitors simply see that.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
  var EASE = "cubic-bezier(.16,1,.3,1)", POP = "cubic-bezier(.34,1.56,.64,1)";
  document.querySelectorAll("[data-live]").forEach(function (card) {
    var feed = card.querySelector(".feed"), script = [].slice.call(feed.children).map(function (n) { return n.cloneNode(true); });
    var count = card.querySelector("[data-count]"), goal = count ? +count.dataset.count : 0, from = count ? +count.dataset.from : 0;
    var seen = false, paused = false, waiting = null, left = 0, due = 0, timer = 0;
    feed.style.height = Math.min(feed.offsetHeight, +card.dataset.h || 310) + "px"; card.classList.add("on");

    // one clock that can stop: everything in the scene waits on this
    function go() { if (!waiting || timer || !seen || paused || document.hidden) return; due = performance.now() + left; timer = setTimeout(function () { var f = waiting; waiting = null; timer = 0; f(); }, left); }
    function hold() { if (timer) { clearTimeout(timer); timer = 0; left = Math.max(0, due - performance.now()); } }
    function wait(ms) { return new Promise(function (r) { waiting = r; left = ms; go(); }); }
    function sync() { var run = seen && !paused && !document.hidden; card.classList.toggle("held", !run); run ? go() : hold(); }

    // change the feed, and let everything already there glide to its new place
    function shift(change) {
      var kids = [].slice.call(feed.children), was = kids.map(function (k) { return k.getBoundingClientRect().top; }); change();
      kids.forEach(function (k, i) { if (!k.isConnected) return; var d = was[i] - k.getBoundingClientRect().top; if (Math.abs(d) > 1) k.animate([{ transform: "translateY(" + d + "px)" }, { transform: "none" }], { duration: 420, easing: EASE }); });
      while (feed.children.length > 9) feed.removeChild(feed.firstChild);
    }
    function enter(el) { el.animate([{ opacity: 0, transform: "translateY(18px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: EASE }); }

    async function play() {
      for (;;) {
        if (count) climb();
        var open = +card.dataset.live || 2;   // never opens on an empty card
        for (var k = 0; k < open; k++) { var first = script[k].cloneNode(true); feed.appendChild(first); enter(first); }
        for (var i = open; i < script.length; i++) {
          var src = script[i], el = src.cloneNode(true), d = src.dataset, dots = null;
          await wait(+d.wait || 900);
          if (d.typing) {
            dots = document.createElement("li"); dots.className = src.className + " typing"; dots.innerHTML = "<i></i><i></i><i></i>";
            shift(function () { feed.appendChild(dots); }); enter(dots); await wait(+d.typing);
          }
          var done = el.querySelector("[data-after]"), before = el.querySelector("[data-before]"), press = el.querySelector("[data-press]");
          if (before && done) { done.hidden = true; before.hidden = false; el.classList.add("raw"); }
          if (press) press.classList.remove("hit");
          shift(function () { if (dots) feed.removeChild(dots); feed.appendChild(el); }); enter(el);
          if (before && done) {
            await wait(1300); el.classList.add("scan"); await wait(750);
            shift(function () { el.classList.remove("raw", "scan"); before.hidden = true; done.hidden = false; }); el.animate([{ transform: "scale(.94)" }, { transform: "none" }], { duration: 400, easing: POP });
          }
          if (press) { await wait(1500); press.classList.add("hit"); press.animate([{ transform: "none" }, { transform: "scale(.88)" }, { transform: "none" }], { duration: 360, easing: POP }); }
        }
        await wait(5200);
        feed.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }); await wait(340);
        feed.textContent = ""; feed.getAnimations().forEach(function (a) { a.cancel(); });
      }
    }
    var tick = 0;
    function climb() { clearInterval(tick); var n = from; count.textContent = n; tick = setInterval(function () { if (card.classList.contains("held")) return; n = Math.min(goal, n + Math.ceil(Math.random() * 11)); count.textContent = n; if (n >= goal) clearInterval(tick); }, 420); }

    var b = document.createElement("button"); b.type = "button"; b.className = "live-stop"; b.textContent = "\u2016"; b.setAttribute("aria-label", "Pause the example");
    b.addEventListener("click", function () { paused = !paused; b.textContent = paused ? "\u25B6" : "\u2016"; b.setAttribute("aria-label", paused ? "Play the example" : "Pause the example"); sync(); });
    card.querySelector(".lh").appendChild(b);
    feed.textContent = ""; play();
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; sync(); }, { threshold: .2 }).observe(card);
    document.addEventListener("visibilitychange", sync);
  });
})();
