// DontMiss 3D objects (16 Dec 2026): real geometry, physical materials and studio lights, drawn live.
// Built with three.js (MIT) by _build/3d/build.sh into one file. Logos come from the official marks in img/icons.
import * as T from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const P = Math.PI, V2 = (x, y) => new T.Vector2(x, y), V3 = (x, y, z) => new T.Vector3(x, y, z);
const base = new URL(".", document.currentScript ? document.currentScript.src : location.href).href;

// ---------- surface detail ----------
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grain = canvasTex(256, 256, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 150 + rand() * 105; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, 3, 3);
const brushed = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#999"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 90 + rand() * 150 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(0, rand() * h, w, .5 + rand() * 1.6); } }, 1, 2);
const mesh = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 13; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 32 - 32, 0); g.lineTo(i * 32 + 32, 64); g.moveTo(i * 32 + 32, 0); g.lineTo(i * 32 - 32, 64); g.stroke(); } }, 22, 14);
const wood = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#E2BE93"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,100,55,${rand() * .25})`; g.fillRect(rand() * w, 0, 1 + rand() * 2, h); } });

const phys = o => new T.MeshPhysicalMaterial(o);
const metal = (c, r = .2, o = {}) => phys({ color: c, metalness: 1, roughness: r, clearcoat: .35, clearcoatRoughness: .12, ...o });
const lacquer = (c, o = {}) => phys({ color: c, metalness: .25, roughness: .42, roughnessMap: grain, clearcoat: 1, clearcoatRoughness: .045, ...o });
const satin = (c, o = {}) => phys({ color: c, metalness: 0, roughness: .62, roughnessMap: grain, sheen: .4, sheenRoughness: .5, sheenColor: new T.Color("#CFC6F5"), ...o });
const M = {
  violet: metal("#B15AFF", .2), violetBrushed: metal("#B15AFF", .5, { roughnessMap: brushed }), indigo: lacquer("#4D41DE"), deep: lacquer("#2A1B6B"),
  ink: phys({ color: "#150C30", metalness: .1, roughness: .35, clearcoat: 1, clearcoatRoughness: .05 }),
  chrome: metal("#FBFAFF", .1), steel: metal("#CFCBE2", .42, { roughnessMap: brushed }), pearl: lacquer("#F4F1FF", { metalness: 0, roughness: .35 }),
  white: lacquer("#FFFFFF", { metalness: 0, roughness: .3 }), lilac: lacquer("#B79BFF"), pink: lacquer("#C77BFF"), purple: lacquer("#8A2BE0"),
  rubber: phys({ color: "#1C1238", roughness: .85, bumpMap: grain, bumpScale: .4 }), paper: satin("#FBFAFF", { bumpMap: grain, bumpScale: .25 })
};

// ---------- shapes ----------
const mk = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const grp = (...k) => { const g = new T.Group(); k.forEach(c => g.add(c)); return g; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
// doubled points tear the bevel, so every outline is cleaned first
function clean(shape, curve) {
  const tidy = pts => { const e = Math.sqrt(Math.abs(T.ShapeUtils.area(pts))) * 1e-3, o = []; pts.forEach(q => { if (!o.length || q.distanceTo(o[o.length - 1]) > e) o.push(q); }); while (o.length > 3 && o[0].distanceTo(o[o.length - 1]) <= e) o.pop(); return o; };
  const s = new T.Shape(tidy(shape.getPoints(curve))); s.holes = (shape.holes || []).map(h => new T.Path(tidy(h.getPoints(curve)))); return s;
}
function extrude(shape, depth, bevel, seg = 6, curve = 16) {
  let g = new T.ExtrudeGeometry(clean(shape, curve), { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, -depth / 2 + bevel); return toCreasedNormals(g, .7);
}
function rrect(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -P / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, P / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, P / 2, P); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, P, P * 1.5); return s; }
// a gently domed face, like moulded plastic, so light rolls across it
function dome(shape, h, m, rings = 14) {
  const c = shape.getPoints(14), pts = c.filter((q, i) => !i || q.distanceTo(c[i - 1]) > 1e-4); if (pts[0].distanceTo(pts[pts.length - 1]) < 1e-4) pts.pop();
  const n = pts.length, pos = [0, 0, h], uv = [.5, .5], ix = [];
  for (let k = 1; k <= rings; k++) { const t = k / rings; pts.forEach(q => { pos.push(q.x * t, q.y * t, h * (1 - t ** 2.4)); uv.push(q.x * t / 2 + .5, q.y * t / 2 + .5); }); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; ix.push(0, 1 + i, 1 + j); for (let k = 0; k < rings - 1; k++) { const a = 1 + k * n; ix.push(a + i, a + n + i, a + j, a + j, a + n + i, a + n + j); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g.translate(0, 0, .008); return mk(g, m);
}
const disc = r => { const c = new T.Shape(); c.absarc(0, 0, r, 0, P * 2); return c; };
const box = (w, h, d, r, m) => mk(new RoundedBoxGeometry(w, h, d, 4, r), m);
const ball = (r, m) => mk(new T.SphereGeometry(r, 40, 28), m);
const rod = (a, b, h, m, n = 64) => mk(new T.CylinderGeometry(a, b, h, n), m);
const pill = (r, h, m) => mk(new T.CapsuleGeometry(r, h, 8, 24), m);
const tube = (pts, r, m, closed = false) => { const c = new T.CatmullRomCurve3(pts, closed, "centripetal"); const g = grp(mk(new T.TubeGeometry(c, pts.length > 8 ? 120 : 24, r, 20, closed), m)); if (!closed) [pts[0], pts[pts.length - 1]].forEach(p => { const b = ball(r, m); b.position.copy(p); g.add(b); }); return g; };
const lathe = (pts, m, n = 96) => { const c = new T.SplineCurve(pts.map(p => V2(...p))); const g = new T.LatheGeometry(c.getPoints(64), n); const o = mk(g, m); return o; };

// ---------- logos: the official outline, raised on a solid block ----------
const loader = new SVGLoader();
function mark(svg, size, depth, mat, holesOnly) {
  const g = new T.Group();
  loader.parse(svg).paths.forEach(p => SVGLoader.createShapes(p).forEach(s => (holesOnly ? s.holes.map(h => new T.Shape(h.getPoints(40))) : [s]).forEach(q => g.add(mk(extrude(q, depth / size * 24, .28, 3, 14), mat)))));
  const b = new T.Box3().setFromObject(g), c = b.getCenter(V3()), d = b.getSize(V3()), k = size / Math.max(d.x, d.y);
  g.children.forEach(m => m.geometry.translate(-c.x, -c.y, -c.z)); g.scale.setScalar(k); g.children.forEach(m => m.geometry.rotateX(P)); return g;
}
const BLOCK = { x: ["#0D0D10", .98], linkedin: ["#0A66C2", .95, 1], buffer: ["#211E20", .98], typefully: ["#1D8BF5", 1.02], discord: ["#5865F2", 1.06] };
async function logo(n) {
  const svg = await (await fetch(new URL("img/icons/" + n + ".svg", base))).text();
  if (n === "telegram") { const m = lacquer("#229ED9", { metalness: .1 }); return grp(mk(extrude(disc(.92), .46, .12, 12, 120), m), at(dome(disc(.8), .07, m), 0, 0, .23), at(mark(svg, 1.02, .16, M.white, true), -.04, 0, .33)); }
  const [c, s, holes] = BLOCK[n];
  const m = lacquer(c, { metalness: .1 }); return grp(mk(extrude(rrect(1.74, 1.74, .46), .5, .12, 8, 16), m), at(dome(rrect(1.5, 1.5, .34), .07, m), 0, 0, .25), at(mark(svg, s, .16, M.white, holes), 0, 0, .35));
}

// ---------- objects ----------
const O = {
  bell() {
    const b = lathe([[.1, .86], [.3, .82], [.46, .62], [.53, .3], [.58, -.05], [.68, -.36], [.86, -.6], [.9, -.68], [.86, -.73], [.78, -.68], [.6, -.36], [.48, 0], [.42, .4], [.2, .66], [0, .7]], metal("#B15AFF", .17, { side: T.DoubleSide }));
    const r1 = at(mk(new T.TorusGeometry(.605, .022, 12, 72), M.chrome), 0, -.16, 0, P / 2), r2 = at(mk(new T.TorusGeometry(.845, .026, 12, 72), M.chrome), 0, -.6, 0, P / 2);
    return at(grp(b, r1, r2, at(ball(.2, M.chrome), 0, -.78, 0), at(rod(.1, .16, .14, M.chrome), 0, .88, 0), at(mk(new T.TorusGeometry(.12, .045, 20, 60), M.chrome), 0, 1.02, 0)), 0, -.04, 0, 0, 0, -.16);
  },
  moon() {
    const nu = 150, nv = 56, R = .98, r = .82, off = .44, pos = [], idx = [], uv = [];
    const tm = Math.acos((off * off + R * R - r * r) / (2 * off * R));
    const cr = [[.12, .5, .15], [.36, -.3, .12], [.58, .35, .17], [.76, -.2, .1], [.28, .95, .09], [.47, -.75, .11], [.67, 1.1, .08]];
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, a = tm + (2 * P - 2 * tm) * u, o = V2(R * Math.cos(a), R * Math.sin(a));
      const dx = Math.cos(a), B = -off * dx, inner = off * dx + Math.sqrt(Math.max(0, r * r - off * off * Math.sin(a) ** 2)), w = Math.max(.004, (R - Math.max(0, inner)) / 2), mid = R - w;
      for (let j = 0; j <= nv; j++) {
        const v = j / nv * 2 * P; let d = 0;
        cr.forEach(([cu, cv, s]) => { let dv = Math.atan2(Math.sin(v - cv - P / 2), Math.cos(v - cv - P / 2)), q = Math.hypot((u - cu) * 4.4, dv * w * 1.1) / s; if (q < 1.5) d += q < 1 ? -.05 * (1 - q * q) + .012 * q : .012 * (1.5 - q) * 2; });
        const ww = w + d * Math.min(1, w * 3), rr = mid + Math.cos(v) * ww; pos.push(dx * rr, Math.sin(a) * rr, Math.sin(v) * ww * .95); uv.push(u * 4, j / nv);
        if (i < nu && j < nv) { const k = i * (nv + 1) + j; idx.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return at(grp(mk(g, phys({ color: "#9B5CF0", metalness: .35, roughness: .5, roughnessMap: grain, bumpMap: grain, bumpScale: .5, clearcoat: .6, clearcoatRoughness: .25, side: T.DoubleSide }))), .1, 0, 0, 0, 0, -.45);
  },
  undo() {
    const a = new T.Shape(), w = .115; a.moveTo(-.02, -.3 - w); a.lineTo(.12, -.3 - w); a.absarc(.12, 0, .3 + w, -P / 2, P / 2); a.lineTo(-.14, .3 + w); a.lineTo(-.14, .3 + .27); a.lineTo(-.54, .3); a.lineTo(-.14, .3 - .27); a.lineTo(-.14, .3 - w); a.lineTo(.12, .3 - w); a.absarc(.12, 0, .3 - w, P / 2, -P / 2, true); a.lineTo(-.02, -.3 + w); a.absarc(-.02, -.3, w, P / 2, P * 1.5);
    return grp(mk(extrude(rrect(1.78, 1.78, .42), .26, .08, 8), lacquer("#2A1B6B")).translateZ(-.3), at(mk(extrude(rrect(1.46, 1.46, .36), .6, .2, 14), M.indigo), 0, 0, .02), at(dome(rrect(1.06, 1.06, .16), .05, M.indigo), 0, 0, .32), at(mk(extrude(a, .13, .04, 5), M.white), .03, 0, .4));
  },
  quiet() {
    const cone = lathe([[.1, -.1], [.3, .02], [.52, .18], [.56, .2]], phys({ color: "#2B1C5E", roughness: .7, roughnessMap: grain, side: T.DoubleSide })), bodyM = M.indigo;
    const ringz = (r, t, m, z) => at(mk(new T.TorusGeometry(r, t, 12, 72), m), 0, 0, z);
    const bolts = [0, 1, 2, 3].map(i => at(rod(.045, .045, .05, M.chrome, 32), Math.cos(P / 4 + i * P / 2) * .86, Math.sin(P / 4 + i * P / 2) * .86, .34, P / 2));
    const front = rrect(1.7, 1.7, .4), hole = new T.Path(); hole.absarc(0, 0, .6, 0, P * 2, true); front.holes.push(hole);
    return grp(mk(extrude(front, .62, .1, 12, 72), bodyM), at(box(1.4, 1.4, .1, .04, M.ink), 0, 0, -.24), ringz(.66, .06, M.chrome, .32), ringz(.555, .06, M.rubber, .33), at(cone, 0, 0, .14, P / 2), at(ball(.22, M.violet), 0, 0, .08), ...bolts, at(pill(.085, 2, M.pink), 0, 0, .56, 0, 0, P / 4));
  },
  chart() {
    const hs = [.62, .95, .78, 1.42], ms = [M.lilac, M.indigo, M.pink, M.violet];
    return at(grp(at(box(1.9, .16, .8, .07, M.ink), 0, -.8, 0), ...hs.map((h, i) => at(box(.34, h, .42, .07, ms[i]), -.66 + i * .44, -.71 + h / 2, 0))), 0, .05, 0);
  },
  chain() {
    const link = (gap) => { const pts = [], n = 44; for (let i = 0; i < n; i++) { const t = i / n * 2 * P, x = Math.cos(t), y = Math.sin(t); if (gap && Math.abs(Math.atan2(y, x)) < .5) continue; pts.push(V3(Math.sign(x) * Math.max(0, Math.abs(x) * .34) + (x > 0 ? .2 : -.2) * Math.min(1, Math.abs(x) * 3), y * .34, 0)); }
      if (gap) { const k = pts.findIndex((q, i) => i && q.distanceTo(pts[i - 1]) > .3); if (k > 0) pts.push(...pts.splice(0, k)); } return pts; };
    return at(grp(at(tube(link(true), .125, M.chrome), -.5, -.02, 0, .35, 0, 0), at(tube(link(true).map(p => V3(-p.x, p.y, p.z)), .125, M.violet), .5, .02, 0, -.35, 0, 0), ...[[0, .42, .5], [.16, .6, -.25], [-.16, .56, .15], [0, -.44, -.5], [.16, -.6, .25], [-.16, -.58, -.15]].map(([x, y, r]) => at(pill(.036, .17, M.pink), x, y, 0, 0, 0, r))), 0, 0, 0, 0, 0, .7);
  },
  shield() {
    const half = (k, d) => { const s = new T.Shape(); s.moveTo(0, -.98 * k); s.bezierCurveTo(.5 * k, -.72 * k, .8 * k, -.3 * k, .8 * k, .24 * k); s.lineTo(.8 * k, .66 * k); s.bezierCurveTo(.5 * k, .68 * k, .22 * k, .78 * k, 0, .96 * k); s.lineTo(0, -.98 * k); return s; };
    const full = k => { const s = new T.Shape(); s.moveTo(0, -.98 * k); s.bezierCurveTo(.5 * k, -.72 * k, .8 * k, -.3 * k, .8 * k, .24 * k); s.lineTo(.8 * k, .66 * k); s.bezierCurveTo(.5 * k, .68 * k, .22 * k, .78 * k, 0, .96 * k); s.bezierCurveTo(-.22 * k, .78 * k, -.5 * k, .68 * k, -.8 * k, .66 * k); s.lineTo(-.8 * k, .24 * k); s.bezierCurveTo(-.8 * k, -.3 * k, -.5 * k, -.72 * k, 0, -.98 * k); return s; };
    const R = at(mk(extrude(half(.84), .2, .03), M.violetBrushed), 0, 0, .25, 0, .24), L = at(mk(extrude(half(.84), .2, .03), metal("#6656FF", .5, { roughnessMap: brushed })), 0, 0, .25, 0, P - .24);
    const t = new T.Shape(); t.moveTo(-.33, .02); t.lineTo(-.2, .15); t.lineTo(-.06, .01); t.lineTo(.25, .32); t.lineTo(.38, .19); t.lineTo(-.06, -.25); t.closePath();
    return grp(mk(extrude(full(1), .42, .055, 10, 64), M.chrome), R, L, at(mk(extrude(t, .16, .035, 6), M.white), 0, 0, .4));
  },
  mic() {
    const grille = at(mk(new T.SphereGeometry(.46, 56, 36), metal("#EDEAF8", .26, { alphaMap: mesh, alphaTest: .45, side: T.DoubleSide, bumpMap: mesh, bumpScale: 2, clearcoat: 0 })), 0, .58, 0); grille.scale.y = 1.06;
    const body = lathe([[0, -1.1], [.17, -1.1], [.2, -1.04], [.21, -.6], [.27, .05], [.31, .2], [.31, .24], [0, .24]], lacquer("#8A2BE0", { roughnessMap: null, metalness: .5, roughness: .3 }));
    return at(grp(grille, at(ball(.4, M.rubber), 0, .58, 0), at(mk(new T.TorusGeometry(.455, .055, 12, 72), M.chrome), 0, .56, 0, P / 2), at(rod(.4, .3, .2, M.chrome), 0, .27, 0), body, at(box(.11, .26, .08, .035, M.chrome), 0, -.12, .25, -.09), at(rod(.205, .205, .07, M.chrome), 0, -.78, 0)), 0, .02, 0, .1, 0, -.5);
  },
  memo() {
    const sheet = (r, z) => at(mk(extrude(rrect(1.3, 1.66, .09), .035, .012, 3), M.paper), 0, 0, z, 0, 0, r), g = grp(sheet(.09, -.08), sheet(-.05, -.035), sheet(0, .01));
    g.add(at(box(.62, .12, .02, .009, M.purple), -.2, .56, .035)); [.3, .1, -.1, -.3].forEach((y, i) => g.add(at(box(i === 3 ? .5 : .96, .05, .016, .007, M.lilac), i === 3 ? -.23 : 0, y, .034)));
    const hex = at(mk(toCreasedNormals(new T.CylinderGeometry(.105, .105, 1.1, 6), .4), M.violet), 0, .1, 0), pen = grp(hex, at(mk(new T.CylinderGeometry(.1, .03, .22, 48), phys({ map: wood, roughness: .7 })), 0, -.56, 0), at(mk(new T.ConeGeometry(.032, .07, 32), M.ink), 0, -.7, 0, P), at(rod(.11, .11, .13, M.chrome), 0, .7, 0), at(pill(.1, .08, M.pink), 0, .8, 0));
    return grp(g, at(pen, .5, -.28, .2, .12, 0, -.75));
  },
  up() {
    const pts = [V3(-.85, -.5, 0), V3(-.42, -.06, 0), V3(-.08, -.24, 0), V3(.5, .48, 0)], g = grp(at(box(1.96, .14, .7, .06, M.ink), 0, -.88, 0));
    [.36, .62, .5, .98].forEach((h, i) => g.add(at(box(.32, h, .36, .06, [M.lilac, M.indigo, M.lilac, M.indigo][i]), -.69 + i * .46, -.8 + h / 2, -.1)));
    const line = new T.CurvePath(); for (let i = 1; i < pts.length; i++) g.add(at(tube([pts[i - 1], pts[i]], .075, M.violet), 0, .12, .3));
    const dir = Math.atan2(.72, .58); g.add(at(mk(toCreasedNormals(new T.ConeGeometry(.22, .4, 64), .6), M.violet), .62, .75, .3, 0, 0, dir - P / 2)); return g;
  },
  wave() {
    const person = (m, s) => { const g = grp(at(ball(.36, m), 0, .5, 0), lathe([[0, -.78], [.62, -.78], [.69, -.72], [.68, -.5], [.56, -.16], [.3, .02], [0, .06]], m)); g.scale.setScalar(s); return g; };
    const plus = grp(at(rod(.36, .36, .16, M.white), 0, 0, 0, P / 2), at(box(.4, .11, .1, .04, M.purple), 0, 0, .1), at(box(.11, .4, .1, .04, M.purple), 0, 0, .1));
    return grp(at(person(satin("#B79BFF", { clearcoat: .5, clearcoatRoughness: .3 }), .8), -.42, -.02, -.45), at(person(satin("#7E22CE", { clearcoat: .6, clearcoatRoughness: .25, roughness: .5 }), 1), .16, -.08, .1), at(plus, .72, -.5, .66));
  },
  report() {
    const g = grp(mk(extrude(rrect(2.1, 1.66, .26), .3, .09, 10), M.pearl), at(dome(rrect(1.92, 1.48, .17), .05, M.pearl), 0, 0, .15)), ms = [M.lilac, M.lilac, M.indigo, M.violet];
    [.42, .62, .82, 1.1].forEach((h, i) => g.add(at(box(.28, h, .22, .07, ms[i]), -.63 + i * .42, -.6 + h / 2, .22))); return g;
  },
  ring() {
    const arc = (a, m, t) => new T.TorusGeometry(.5, t, 20, 80, a), cap = a => at(ball(.17, M.violet), Math.cos(a) * .5, Math.sin(a) * .5, .22), A = P * 2 * .68;
    return grp(mk(extrude(rrect(1.74, 1.74, .4), .3, .09, 10), M.pearl), at(dome(rrect(1.56, 1.56, .31), .05, M.pearl), 0, 0, .15), at(mk(arc(P * 2, 0, .13), M.lilac), 0, 0, .19), at(mk(arc(A, 0, .17), M.violet), 0, 0, .22, 0, 0, P / 2 - A), cap(P / 2), cap(P / 2 - A));
  },
  async game() {
    const g = (await new GLTFLoader().loadAsync(new URL("img/3d/gamepad.gltf", base).href)).scene;
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; o.material = phys({ map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap, metalness: 1, roughness: .8, color: "#FFFFFF", clearcoat: .5, clearcoatRoughness: .2 });
      o.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(vec3(.13,.05,.42),vec3(.62,.42,1.),smoothstep(.0,.55,lum))*(.45+lum*1.7);"); }; } });
    const b = new T.Box3().setFromObject(g), c = b.getCenter(V3()), s = 2.15 / Math.max(...b.getSize(V3()).toArray()); g.position.copy(c).multiplyScalar(-1); const w = grp(g); w.scale.setScalar(s); return grp(at(w, 0, 0, 0, P / 2, 0, 0));
  }
};
["x", "linkedin", "buffer", "typefully", "telegram", "discord"].forEach(n => { O[n] = () => logo(n); });

// ---------- the studio ----------
function studio(r) {
  const s = new T.Scene(), rg = new T.SphereGeometry(20, 48, 32), rp = rg.attributes.position, rc = [], hi = new T.Color("#F3F0FF").multiplyScalar(1.15), mid = new T.Color("#A79FCB").multiplyScalar(.7), lo = new T.Color("#1B1240").multiplyScalar(.6), k = new T.Color();
  for (let i = 0; i < rp.count; i++) { const y = rp.getY(i) / 20; y > 0 ? k.copy(mid).lerp(hi, Math.min(1, y * 1.5)) : k.copy(mid).lerp(lo, Math.min(1, -y * 2.6)); rc.push(k.r, k.g, k.b); }
  rg.setAttribute("color", new T.Float32BufferAttribute(rc, 3)); s.add(new T.Mesh(rg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const soft = (w, h, x, y, z, i, c = "#FFFFFF") => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  soft(11, 6, 0, 11, 3, 9); soft(2.4, 12, -10, 2, 5, 8); soft(2, 10, 10, 1, 2, 5, "#CDBBFF"); soft(5, 2.4, 5, 7, 12, 2.2); soft(14, 3, 0, -9, 4, .9, "#B7A4FF"); soft(5, 8, -3, 2, -12, 3, "#A78BFF");
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, .015).texture; g.dispose(); return t;
}
const shadowTex = () => canvasTex(128, 128, (g) => { const a = g.createRadialGradient(64, 64, 2, 64, 64, 63); a.addColorStop(0, "rgba(30,16,80,.62)"); a.addColorStop(.4, "rgba(30,16,80,.3)"); a.addColorStop(1, "rgba(30,16,80,0)"); g.fillStyle = a; g.fillRect(0, 0, 128, 128); });

// canvas: where to draw. items: [{name, x, y, rx, ry, rz, s, unit, lift}] in CSS pixels from the canvas's top left; edit them, then call render()
export function mount(canvas, items, onReady) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(16, 1, 10, 20000); scene.environment = studio(r); scene.environmentIntensity = 1;
  const key = new T.DirectionalLight("#FFFFFF", 2.1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 3; r.shadowMap.autoUpdate = false; key.shadow.intensity = .7; scene.add(key, key.target);
  const st = shadowTex(); let frame = 0, W = 0, H = 0, ratio = Math.max(2, Math.min(3, (window.devicePixelRatio || 1) * 1.5)), tPrev = 0, slow = 0, seen = 0;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; r.setPixelRatio(ratio); r.setSize(W, H, false);
    const d = H / 2 / Math.tan(8 * P / 180); cam.aspect = W / H; cam.position.set(0, 0, d); cam.far = d * 2; cam.updateProjectionMatrix();
    const c = key.shadow.camera, e = Math.max(W, H) * .62; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 10; c.far = 3000; c.updateProjectionMatrix(); key.position.set(-420, 900, 1000); key.shadow.bias = -.0008; key.shadow.normalBias = 1.2;
  }
  size();
  const ready = Promise.all(items.map(async it => {
    const g = await O[it.name](), holder = grp(g), sh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false }));
    sh.renderOrder = -1; scene.add(holder, sh); it.o = holder; it.sh = sh;
  })).then(() => { render(); onReady && onReady(); });
  // finest drawing first; if this device can't keep up, step the sharpness down rather than stutter
  function pace() { const n = performance.now(), d = n - tPrev; tPrev = n; if (d > 200) return; if (++seen < 20) return; slow += d; if (seen === 60) { if (slow / 40 > 38 && ratio > 1.25) { ratio = Math.max(1.25, ratio * .8); size(); } seen = slow = 0; } }
  function render() {
    if (!W || !H) return; pace();
    items.forEach(it => {
      if (!it.o) return; const u = it.unit || 64, s = u * (it.s || 1), x = it.x - W / 2, y = H / 2 - it.y, off = it.y < -u * 2 || it.y > H + u * 2, l = it.lift || 0;
      it.o.visible = it.sh.visible = !off; if (off) return; it.z = (it.z || 0) + ((it.s > 1.03 ? u * 2.6 : 0) - (it.z || 0)) * .2; it.o.position.set(x, y + l, it.z); it.o.scale.setScalar(s); it.o.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
      it.sh.position.set(x, y - u * 1.2, 0); const k = 1 + l / u * .5; it.sh.scale.set(u * 1.9 * k, u * .3 * k, 1); it.sh.material.opacity = Math.max(.25, 1 - l / u);
    });
    if (frame++ % 3 === 0) r.shadowMap.needsUpdate = true;   // soft shadows can trail by a frame or two unseen
    r.render(scene, cam);
  }
  return { render, size, ready, get info() { return { ratio, tris: r.info.render.triangles, calls: r.info.render.calls }; }, dispose: () => r.dispose() };
}
window.Icons3D = { mount };
