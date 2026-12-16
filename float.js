// Floating pieces (16 Dec 2026). Every item in a .fl field wanders on its own: in a loop, along a rectangle,
// right across the field, in a loose drift, or not at all until someone touches it. Items can be pushed, tapped and thrown.
// Without JavaScript, or with reduced motion, the field is a tidy, centred row and nothing moves.
// Items with data-3d are drawn as real 3D objects by icons3d.js, loaded only when the field is near the screen.
(function () {
  var here = document.currentScript ? document.currentScript.src : "", lib = null;
  function load3d() { return lib = lib || new Promise(function (ok, no) { var s = document.createElement("script"); s.src = here.replace(/float\.js.*$/, "icons3d.js"); s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) return;

  var PAD = 40;   // the drawing reaches a little past the field, so nothing is cut at the edges
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  document.querySelectorAll(".fl").forEach(function (field) {
    var els = [].slice.call(field.querySelectorAll(".fi"));
    var W = 0, H = 0, items = [], mouse = null, held = null, running = false, paused = false, seen = false, last = 0, stage = null;

    function measure() { W = field.clientWidth; H = field.clientHeight; items.forEach(function (o) { o.w = o.el.offsetWidth / 2; o.h = o.el.offsetHeight / 2; var p = o.el.querySelector("img"); o.unit = p ? p.offsetWidth / 2.35 : 50; o.iy = p ? p.offsetTop + p.offsetHeight / 2 : o.h; }); if (stage) stage.size(); }
    function keepIn(o, x, y) { return [clamp(x, o.w + 4, Math.max(o.w + 4, W - o.w - 4)), clamp(y, o.h + 4, Math.max(o.h + 4, H - o.h - 4))]; }

    // each mode hands back a moving target; the item follows it softly, so changing mode never jumps
    function setMode(o, name) {
      var modes = ["loop", "box", "across", "drift", "rest"];
      if (!name) do { name = modes[Math.floor(Math.random() * modes.length)]; } while (name === o.mode);
      o.mode = name; o.t = 0; o.dir = Math.random() < 0.5 ? -1 : 1; o.hx = o.x; o.hy = o.y;
      o.life = rnd(7, 13);
      if (name === "loop") { o.r = rnd(34, 78); o.a0 = rnd(0, 6.28); o.sp = rnd(0.45, 0.8); o.hx = o.x - Math.cos(o.a0) * o.r; o.hy = o.y - Math.sin(o.a0) * o.r; }
      if (name === "box") { o.bw = rnd(90, 190); o.bh = rnd(50, 110); o.sp = rnd(38, 58); o.sx = o.x > W / 2 ? -1 : 1; o.sy = o.y > H / 2 ? -1 : 1; }
      if (name === "across") { o.to = o.x > W / 2 ? o.w + 8 : W - o.w - 8; o.sp = rnd(42, 72); o.life = Math.abs(o.to - o.x) / o.sp + 1; o.am = rnd(10, 34); }
      if (name === "drift") { o.p = [rnd(0.25, 0.55), rnd(0.2, 0.5), rnd(0, 6.28), rnd(0, 6.28)]; o.r = rnd(30, 70); }
    }
    function target(o) {
      var t = o.t, d;
      if (o.mode === "loop") return [o.hx + Math.cos(o.a0 + o.dir * o.sp * t) * o.r, o.hy + Math.sin(o.a0 + o.dir * o.sp * t) * o.r];
      if (o.mode === "box") {
        d = (o.sp * t) % (2 * (o.bw + o.bh));
        var bx = d < o.bw ? d : d < o.bw + o.bh ? o.bw : d < 2 * o.bw + o.bh ? 2 * o.bw + o.bh - d : 0;
        var by = d < o.bw ? 0 : d < o.bw + o.bh ? d - o.bw : d < 2 * o.bw + o.bh ? o.bh : 2 * (o.bw + o.bh) - d;
        return [o.hx + o.sx * bx, o.hy + o.sy * by];
      }
      if (o.mode === "across") { d = o.to > o.hx ? 1 : -1; return [o.hx + d * Math.min(o.sp * t, Math.abs(o.to - o.hx)), o.hy + Math.sin(t * 0.8) * o.am]; }
      if (o.mode === "drift") return [o.hx + (Math.sin(t * o.p[0] + o.p[2]) - Math.sin(o.p[2])) * o.r, o.hy + (Math.cos(t * o.p[1] + o.p[3]) - Math.cos(o.p[3])) * o.r];
      return [o.hx, o.hy];
    }

    function frame(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.04); last = now;
      items.forEach(function (o) {
        if (o === held) return;
        o.t += dt;
        if (o.mode !== "rest" && o.t > o.life) setMode(o);
        var g = target(o), q = keepIn(o, g[0], g[1]);
        var ax = (q[0] - o.x) * 3 - o.vx * 2.4, ay = (q[1] - o.y) * 3 - o.vy * 2.4;
        items.forEach(function (n) {           // gently make room for each other
          if (n === o) return;
          var dx = o.x - n.x, dy = o.y - n.y, ox = o.w + n.w + 14 - Math.abs(dx), oy = o.h + n.h + 14 - Math.abs(dy);
          if (ox > 0 && oy > 0) {              // the path moves too, so two items never settle on top of each other
            var k2 = ox < oy ? 0 : 1, way = (k2 ? dy : dx) < 0 ? -1 : 1, by = k2 ? oy : ox;
            if (k2) { ay += way * by * 26; o.hy += way * by * 2 * dt; } else { ax += way * by * 26; o.hx += way * by * 2 * dt; }
          }
        });
        if (mouse) {                           // the pointer pushes; a resting item wakes up
          var mx = o.x - mouse[0], my = o.y - mouse[1], m = Math.sqrt(mx * mx + my * my) || 1, reach = Math.max(o.w, o.h) + 46;
          if (m < reach) { var k = (1 - m / reach) * 900; ax += mx / m * k; ay += my / m * k; if (o.mode === "rest") setMode(o, ["loop", "box", "across", "drift"][Math.floor(Math.random() * 4)]); }
        }
        o.vx = clamp(o.vx + ax * dt, -520, 520); o.vy = clamp(o.vy + ay * dt, -520, 520);
        q = keepIn(o, o.x + o.vx * dt, o.y + o.vy * dt);
        if (q[0] !== o.x + o.vx * dt) o.vx *= -0.4;
        if (q[1] !== o.y + o.vy * dt) o.vy *= -0.4;
        o.x = q[0]; o.y = q[1];
      });
      items.forEach(function (o) { turn(o, dt, now / 1000); });
      draw(); requestAnimationFrame(frame);
    }
    // each object leans into its movement, sways a little, and keeps spinning for a moment after a throw
    function turn(o, dt, t) {
      if (o !== held) {
        var rx = 0.24 + Math.sin(t * 0.6 + o.ph) * 0.1 - clamp(o.vy * 0.003, -0.5, 0.5), ry = -0.35 + Math.cos(t * 0.45 + o.ph) * 0.4 + clamp(o.vx * 0.004, -0.8, 0.8);
        ry += Math.round((o.ry - ry) / 6.2832) * 6.2832; rx += Math.round((o.rx - rx) / 6.2832) * 6.2832;
        o.wx += ((rx - o.rx) * 9 - o.wx * 2.8) * dt; o.wy += ((ry - o.ry) * 9 - o.wy * 2.8) * dt; o.rx += o.wx * dt; o.ry += o.wy * dt;
      }
      o.s += ((o === held ? 1.14 : 1) - o.s) * Math.min(1, dt * 12); o.lift = 4 + Math.sin(t * 1.1 + o.ph) * 4 + (o === held ? 14 : 0);
    }
    function draw() {
      if (stage) { items.forEach(function (o) { o.el.style.transform = "translate(" + (o.x - o.w).toFixed(1) + "px," + (o.y - o.h).toFixed(1) + "px)"; o.g.x = o.x + PAD; o.g.y = o.y - o.h + o.iy + PAD; o.g.rx = o.rx; o.g.ry = o.ry; o.g.s = o.s; o.g.lift = o.lift; o.g.unit = o.unit; }); stage.render(); return; }
      items.forEach(function (o) { o.el.style.transform = "translate(" + (o.x - o.w).toFixed(1) + "px," + (o.y - o.h).toFixed(1) + "px) rotate(" + clamp(o.vx * 0.03, -7, 7).toFixed(2) + "deg)"; });
    }
    function sync() { var go = seen && !paused && !document.hidden; if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!go) running = false; }

    field.classList.add("live");
    items = els.map(function (el) { return { el: el, x: 0, y: 0, vx: 0, vy: 0, rx: 0.24, ry: -0.35, wx: 0, wy: 0, s: 1, lift: 4, ph: Math.random() * 6.28 }; }).filter(function (o) { return o.el.offsetWidth > 0; });
    measure();
    var cols = Math.max(2, Math.round(Math.sqrt(items.length * W / Math.max(H, 1) / 1.6))), rows = Math.ceil(items.length / cols);
    items.forEach(function (o, i) {
      var r = Math.floor(i / cols), inRow = r === rows - 1 ? items.length - r * cols : cols;
      var q = keepIn(o, W * (i % cols + 0.5) / inRow + rnd(-18, 18), H * (r + 0.5) / rows + rnd(-14, 14));
      o.x = q[0]; o.y = q[1];
      setMode(o, ["loop", "across", "rest", "box", "drift"][i % 5]);
    });
    draw();

    var at = function (e) { var b = field.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    field.addEventListener("pointermove", function (e) {
      var p = at(e), now = performance.now();
      if (held) { var s = Math.max((now - held.pt) / 1000, 0.008), q = keepIn(held, p[0] - held.gx, p[1] - held.gy); held.vx = clamp((q[0] - held.x) / s, -520, 520); held.vy = clamp((q[1] - held.y) / s, -520, 520); held.x = q[0]; held.y = q[1]; held.pt = now; held.ry += e.movementX * 0.011; held.rx += e.movementY * 0.011; held.wy = e.movementX * 0.5; held.wx = e.movementY * 0.5; if (!running) draw(); }
      else if (e.pointerType === "mouse") mouse = p;
    });
    field.addEventListener("pointerleave", function () { mouse = null; });
    items.forEach(function (o) {
      o.el.addEventListener("pointerdown", function (e) {
        if (e.button) return;
        var p = at(e); mouse = null;
        if (e.pointerType === "mouse") { held = o; o.gx = p[0] - o.x; o.gy = p[1] - o.y; o.pt = performance.now(); o.el.setPointerCapture(e.pointerId); o.el.classList.add("held"); e.preventDefault(); }
        else { o.vx = rnd(180, 360) * (o.x > W / 2 ? -1 : 1); o.vy = rnd(-220, 220); o.wy = rnd(6, 11) * (o.vx < 0 ? -1 : 1); setMode(o, "across"); }   // on a phone a tap sends it off, and scrolling still works
      });
      var drop = function () { if (held !== o) return; held = null; o.el.classList.remove("held"); o.x += o.vx * 0.02; setMode(o, ["loop", "box", "drift"][Math.floor(Math.random() * 3)]); };
      o.el.addEventListener("pointerup", drop); o.el.addEventListener("pointercancel", drop);
    });

    // anything that moves by itself needs an off switch
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "fl-stop"; btn.setAttribute("aria-label", "Pause the movement"); btn.textContent = "‖";
    btn.addEventListener("click", function () { paused = !paused; btn.textContent = paused ? "▶" : "‖"; btn.setAttribute("aria-label", paused ? "Start the movement" : "Pause the movement"); sync(); });
    field.parentNode.appendChild(btn);

    if (field.querySelector("[data-3d]")) {
      new IntersectionObserver(function (es, io) {
        if (!es[es.length - 1].isIntersecting) return; io.disconnect();
        load3d().then(function () {
          var c = document.createElement("canvas"), st; c.setAttribute("aria-hidden", "true"); c.className = "fl-3d"; field.insertBefore(c, field.firstChild);
          items.forEach(function (o) { o.g = { name: o.el.dataset["3d"], x: o.x + PAD, y: o.y - o.h + o.iy + PAD, unit: o.unit, rx: o.rx, ry: o.ry }; });
          try { st = window.Icons3D.mount(c, items.map(function (o) { return o.g; }), function () { stage = st; field.classList.add("is3d"); draw(); }); } catch (x) { c.remove(); }   // no 3D on this device: the pictures stay
        }).catch(function () {});
      }, { rootMargin: "700px" }).observe(field);
    }

    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }).observe(field);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("resize", function () { measure(); items.forEach(function (o) { var q = keepIn(o, o.x, o.y); o.x = q[0]; o.y = q[1]; setMode(o, o.mode); }); draw(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); draw(); });
  });
})();
