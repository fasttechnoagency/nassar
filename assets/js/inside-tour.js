/* =====================================================================
   CENTRAL NASSAR — INSIDE (3D interior after the doors)
   Cold room with whole baladi lambs hanging on the rails  ->  the dining
   hall with wooden tables & chairs  ->  the camera rises above the main
   table and glides down into the exact viewpoint the mansaf film was shot
   from. The film frames are projected onto the tablecloth + wall from that
   viewpoint, so the whole jameed pour plays "on the table" in the room.
   Exposed as window.CNInside(ctx) -> used by the door engine.
   ===================================================================== */
window.CNInside = function(ctx){
"use strict";
var THREE = ctx.THREE, renderer = ctx.renderer, MOBILE = !!ctx.mobile;
var root = new THREE.Group(); root.name = "interior"; root.visible = false;
var D2R = Math.PI / 180;
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function seg(v, a, b){ return clamp((v - a) / (b - a), 0, 1); }
function lerp(a, b, t){ return a + (b - a) * t; }
function easeIO(t){ t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function col(s){ return new THREE.Color(s); }
var rnd = (function(){ var s = 20240611; return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();

/* ---------- noise ---------- */
function hash(x, y, z){ var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y, z){
  var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  function h(a, b, c){ return hash(xi + a, yi + b, zi + c); }
  var x00 = lerp(h(0,0,0), h(1,0,0), u), x10 = lerp(h(0,1,0), h(1,1,0), u), x01 = lerp(h(0,0,1), h(1,0,1), u), x11 = lerp(h(0,1,1), h(1,1,1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}
function fbm(x, y, z){ return vnoise(x, y, z) * .5 + vnoise(x * 2.03, y * 2.03, z * 2.03) * .27 + vnoise(x * 4.1, y * 4.1, z * 4.1) * .15 + vnoise(x * 8.3, y * 8.3, z * 8.3) * .08; }

/* ---------- canvas textures ---------- */
var ANI = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
function ctex(w, h, draw, rep, srgb){
  var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  var t = new THREE.CanvasTexture(c); if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI;
  if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.userData.redraw = function(){ draw(c.getContext("2d"), w, h); t.needsUpdate = true; };
  return t;
}
function speckle(g, w, h, n, a, sz){ for (var i = 0; i < n; i++){ g.fillStyle = Math.random() > .5 ? "rgba(255,255,255," + Math.random() * a + ")" : "rgba(0,0,0," + Math.random() * a + ")"; g.fillRect(Math.random() * w, Math.random() * h, sz || 1, sz || 1); } }
function woodDraw(base, dark, light, planks){
  return function(g, w, h){
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    var n = planks || 1, ph = h / n;
    for (var p = 0; p < n; p++){
      var y0 = p * ph, tone = (Math.random() - .5) * .16;
      g.fillStyle = tone > 0 ? "rgba(255,230,200," + tone + ")" : "rgba(30,15,5," + (-tone) + ")"; g.fillRect(0, y0, w, ph);
      for (var k = 0; k < ph * 1.6; k++){
        var yy = y0 + Math.random() * ph, amp = 1 + Math.random() * 5, f = .002 + Math.random() * .01, ph0 = Math.random() * 7;
        g.strokeStyle = Math.random() > .55 ? light : dark; g.globalAlpha = .05 + Math.random() * .16; g.lineWidth = .6 + Math.random() * 1.6;
        g.beginPath(); for (var x = 0; x <= w; x += 16){ var yv = yy + Math.sin(x * f + ph0) * amp + Math.sin(x * f * 3.1 + ph0) * amp * .3; if (x) g.lineTo(x, yv); else g.moveTo(x, yv); } g.stroke();
      }
      if (Math.random() > .5){ var kx = Math.random() * w, ky = y0 + ph * (.3 + Math.random() * .4); for (var r = 2; r < 18; r += 2.5){ g.globalAlpha = .12; g.strokeStyle = dark; g.beginPath(); g.ellipse(kx, ky, r * 2.6, r * .7, 0, 0, Math.PI * 2); g.stroke(); } }
      g.globalAlpha = 1;
      if (n > 1){ g.fillStyle = "rgba(20,10,4,.55)"; g.fillRect(0, y0, w, 2); g.fillStyle = "rgba(255,240,220,.08)"; g.fillRect(0, y0 + 2, w, 1); }
    }
    g.globalAlpha = 1; speckle(g, w, h, w * h / 60, .05);
  };
}
var tWalnut = ctex(1024, 256, woodDraw("#5a3a24", "#2c190d", "#8a603f", 1), [1, 1]);
var tOak = ctex(1024, 1024, woodDraw("#9b7550", "#5a3d24", "#c39a70", 8), [2.2, 3.4]);
var tBeam = ctex(512, 128, woodDraw("#4a2f1c", "#22130a", "#73513a", 1), [1, 1]);
var tLinen = ctex(512, 512, function(g, w, h){
  g.fillStyle = "#d2d2d2"; g.fillRect(0, 0, w, h);
  for (var y = 0; y < h; y += 2){ g.fillStyle = "rgba(255,255,255," + (Math.random() * .035) + ")"; g.fillRect(0, y, w, 1); }
  for (var x = 0; x < w; x += 2){ g.fillStyle = "rgba(0,0,0," + (Math.random() * .025) + ")"; g.fillRect(x, 0, 1, h); }
  for (var k = 0; k < 500; k++){ var r = 10 + Math.random() * 50, gr = g.createRadialGradient(0, 0, 0, 0, 0, r), a = Math.random() * .02; gr.addColorStop(0, "rgba(0,0,0," + a + ")"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.translate(Math.random() * w, Math.random() * h); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  speckle(g, w, h, 6000, .03);
}, [3, 3]);
var tPlaster = ctex(512, 512, function(g, w, h){
  g.fillStyle = "#d4d4d4"; g.fillRect(0, 0, w, h);
  for (var k = 0; k < 900; k++){ var r = 6 + Math.random() * 40; var gr = g.createRadialGradient(0, 0, 0, 0, 0, r); var a = Math.random() * .018;
    gr.addColorStop(0, Math.random() > .5 ? "rgba(255,255,255," + a + ")" : "rgba(0,0,0," + a + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.save(); g.translate(Math.random() * w, Math.random() * h); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  speckle(g, w, h, 12000, .03);
}, [4, 2]);
var tPanel = ctex(256, 512, function(g, w, h){
  var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#e9eef1"); gr.addColorStop(.5, "#f6f9fa"); gr.addColorStop(1, "#e3e9ec");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (var x = 18; x < w; x += 36){ g.fillStyle = "rgba(0,20,40,.035)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x + 3, 0, 1, h); }
  g.fillStyle = "#9aa6ad"; g.fillRect(0, 0, 3, h); g.fillStyle = "#ffffff"; g.fillRect(3, 0, 2, h);
  var fr = g.createLinearGradient(0, h * .82, 0, h); fr.addColorStop(0, "rgba(255,255,255,0)"); fr.addColorStop(1, "rgba(225,238,246,.9)"); g.fillStyle = fr; g.fillRect(0, h * .82, w, h * .18);
  speckle(g, w, h, 3000, .04);
}, [1, 1]);
var tFloorC = ctex(512, 512, function(g, w, h){
  g.fillStyle = "#8f989d"; g.fillRect(0, 0, w, h);
  for (var k = 0; k < 400; k++){ var r = 10 + Math.random() * 60, gr = g.createRadialGradient(0, 0, 0, 0, 0, r), a = Math.random() * .06; gr.addColorStop(0, "rgba(255,255,255," + a + ")"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.translate(Math.random() * w, Math.random() * h); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  speckle(g, w, h, 30000, .08);
}, [3, 8]);
var tTile = ctex(512, 512, function(g, w, h){
  g.fillStyle = "#c9cfd2"; g.fillRect(0, 0, w, h);
  for (var y = 0; y < 8; y++) for (var x = 0; x < 4; x++){ var l = 238 + Math.random() * 10 | 0; g.fillStyle = "rgb(" + l + "," + (l + 2) + "," + (l + 3) + ")"; g.fillRect(x * 128 + 2, y * 64 + 2, 124, 60); }
  speckle(g, w, h, 4000, .03);
}, [3, 3]);
var tMeatBump = ctex(256, 512, function(g, w, h){
  g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
  for (var k = 0; k < 2600; k++){ var x = Math.random() * w, y = Math.random() * h, l = 6 + Math.random() * 40; g.strokeStyle = Math.random() > .5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.12)"; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 6, y + l); g.stroke(); }
  for (k = 0; k < 500; k++){ var r = 2 + Math.random() * 9; g.fillStyle = "rgba(255,255,255," + Math.random() * .15 + ")"; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, 7); g.fill(); }
}, [2, 2], false);
function radial(stops){ return ctex(128, 128, function(g, w, h){ var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(function(s){ gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
var tSoft = radial([[0, "rgba(255,255,255,1)"], [.4, "rgba(255,255,255,.35)"], [1, "rgba(255,255,255,0)"]]);
var tShadow = radial([[0, "rgba(20,10,4,.55)"], [.6, "rgba(20,10,4,.25)"], [1, "rgba(20,10,4,0)"]]);
var tGlow = radial([[0, "rgba(255,246,226,1)"], [.2, "rgba(255,214,150,.75)"], [.55, "rgba(255,180,100,.18)"], [1, "rgba(255,170,90,0)"]]);
var tCold = radial([[0, "rgba(240,250,255,1)"], [.25, "rgba(215,236,255,.6)"], [1, "rgba(200,225,255,0)"]]);

/* ---------- environments (reflections for steel, wet floor, brass) ---------- */
var pm = new THREE.PMREMGenerator(renderer);
function envFrom(bg, panels){
  var s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(12, 6, 20), new THREE.MeshBasicMaterial({ color: bg, side: THREE.BackSide })));
  panels.forEach(function(p){ var m = new THREE.Mesh(new THREE.PlaneGeometry(p[3], p[4]), new THREE.MeshBasicMaterial({ color: p[5], side: THREE.DoubleSide })); m.position.set(p[0], p[1], p[2]); if (p[6]) m.rotation.set(p[6][0], p[6][1], p[6][2]); s.add(m); });
  var rt = pm.fromScene(s, .035); return rt.texture;
}
var envCold = envFrom(0x6f7a82, [[0, 2.9, -2, .5, 14, 0xffffff, [Math.PI / 2, 0, 0]], [-1.2, 2.9, -2, .3, 14, 0xe8f4ff, [Math.PI / 2, 0, 0]], [1.2, 2.9, -2, .3, 14, 0xe8f4ff, [Math.PI / 2, 0, 0]], [-5.9, 1.5, 0, 16, 3, 0xd8e2e8, [0, Math.PI / 2, 0]], [5.9, 1.5, 0, 16, 3, 0xd8e2e8, [0, Math.PI / 2, 0]]]);
var envWarm = envFrom(0x4a3426, [[-5.9, 1.8, 0, 6, 2.4, 0xfff0d6, [0, Math.PI / 2, 0]], [0, 2.9, 0, 3, 3, 0xffd8a0, [Math.PI / 2, 0, 0]], [5.9, 1.4, 0, 10, 2, 0xc89a6a, [0, Math.PI / 2, 0]], [0, 1.5, -9.9, 10, 3, 0xe2c9a6]]);

/* ---------- materials ---------- */
var mPanel = new THREE.MeshStandardMaterial({ map: tPanel, color: 0xe4eaee, roughness: .32, metalness: .05, envMap: envCold, envMapIntensity: .4 });
var mCeilC = new THREE.MeshStandardMaterial({ map: tPanel, color: 0xdfe6ea, roughness: .5, envMap: envCold, envMapIntensity: .3 });
var mFloorC = new THREE.MeshStandardMaterial({ map: tFloorC, roughness: .16, metalness: 0, envMap: envCold, envMapIntensity: 1.1 });
var mSteel = new THREE.MeshStandardMaterial({ color: 0xd6dde2, roughness: .22, metalness: 1, envMap: envCold, envMapIntensity: 1.2 });
var mSteelDk = new THREE.MeshStandardMaterial({ color: 0x8e979d, roughness: .35, metalness: 1, envMap: envCold, envMapIntensity: 1 });
var mTile = new THREE.MeshStandardMaterial({ map: tTile, roughness: .2, envMap: envCold, envMapIntensity: .6 });
var mPlaster = new THREE.MeshStandardMaterial({ map: tPlaster, color: 0xe6d3bd, roughness: .92, envMap: envWarm, envMapIntensity: .25 });
var mCeilW = new THREE.MeshStandardMaterial({ map: tPlaster, color: 0xd9c4ab, roughness: .95, envMap: envWarm, envMapIntensity: .2 });
var mOak = new THREE.MeshStandardMaterial({ map: tOak, roughness: .5, envMap: envWarm, envMapIntensity: .55 });
var mWalnut = new THREE.MeshStandardMaterial({ map: tWalnut, roughness: .42, envMap: envWarm, envMapIntensity: .6 });
var mBeam = new THREE.MeshStandardMaterial({ map: tBeam, roughness: .7, envMap: envWarm, envMapIntensity: .3 });
var mBrass = new THREE.MeshStandardMaterial({ color: 0xc9973f, roughness: .3, metalness: 1, envMap: envWarm, envMapIntensity: 1.3 });
var mRush = new THREE.MeshStandardMaterial({ color: 0xb8925c, roughness: .9, envMap: envWarm, envMapIntensity: .3 });
var mCeramic = new THREE.MeshStandardMaterial({ color: 0xf3eadc, roughness: .25, envMap: envWarm, envMapIntensity: .8 });
function addMat(o){ o.transparent = true; o.depthWrite = false; o.blending = THREE.AdditiveBlending; return new THREE.MeshBasicMaterial(o); }

/* ---------- geometry helpers ---------- */
function mergeInto(parts){
  // parts: [geometry, matrix4]; output one indexed geometry (position, normal, uv)
  var P = [], N = [], U = [], I = [], off = 0, nm = new THREE.Matrix3(), v = new THREE.Vector3();
  parts.forEach(function(pt){
    var g = pt[0].index ? pt[0] : pt[0], m = pt[1]; nm.getNormalMatrix(m);
    var pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv;
    for (var i = 0; i < pa.count; i++){
      v.fromBufferAttribute(pa, i).applyMatrix4(m); P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z);
      if (ua) U.push(ua.getX(i), ua.getY(i)); else U.push(0, 0);
    }
    if (g.index){ for (i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + off); }
    else { for (i = 0; i < pa.count; i++) I.push(i + off); }
    off += pa.count;
  });
  var out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  out.setIndex(I); return out;
}
function M(x, y, z, rx, ry, rz, sx, sy, sz){
  var m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0));
  return m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx || 1, sy || 1, sz || 1));
}
function box(w, h, d){ return new THREE.BoxGeometry(w, h, d); }
function plane(w, h, mat, x, y, z, rx, ry, rz){ var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); root.add(m); return m; }
function uvScale(g, sx, sy){ var u = g.attributes.uv; for (var i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * sx, u.getY(i) * sy); return g; }
/* wall with a rectangular door opening (in its local xy, facing +z) */
function wallWithHole(w, h, hx0, hx1, hy1, mat, rep){
  var parts = [], L = hx0 + w / 2, R = w / 2 - hx1;
  function q(x0, x1, y0, y1){ var g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); var u = g.attributes.uv; for (var i = 0; i < u.count; i++){ u.setXY(i, (x0 + (x1 - x0) * u.getX(i) + w / 2) / w * rep[0], (y0 + (y1 - y0) * u.getY(i)) / h * rep[1]); } parts.push([g, M((x0 + x1) / 2, (y0 + y1) / 2, 0)]); }
  if (L > 0) q(-w / 2, hx0, 0, h); if (R > 0) q(hx1, w / 2, 0, h); q(hx0, hx1, hy1, h);
  return new THREE.Mesh(mergeInto(parts), mat);
}

/* =====================================================================
   1 · THE COLD ROOM
   ===================================================================== */
var CW = 3.2, CH = 2.9, CZ0 = 0, CZ1 = -9, VZ = 2.6;   // width, height, entry z, exit z, vestibule depth
var cold = new THREE.Group(); root.add(cold);
function cadd(m){ cold.add(m); return m; }
(function(){
  // floor / ceiling / side walls
  var f = new THREE.Mesh(new THREE.PlaneGeometry(CW, -CZ1 + VZ), mFloorC); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, (CZ1 + VZ) / 2); cadd(f);
  var c = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(CW, -CZ1), 3, 1), mCeilC); c.rotation.x = Math.PI / 2; c.position.set(0, CH, CZ1 / 2); cadd(c);
  [-1, 1].forEach(function(s){
    var g = uvScale(new THREE.PlaneGeometry(-CZ1, CH), 8, 1); var w = new THREE.Mesh(g, mPanel);
    w.rotation.y = -s * Math.PI / 2; w.position.set(s * CW / 2, CH / 2, CZ1 / 2); cadd(w);
    // vestibule tiled walls
    var v = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(VZ, CH), 1, 1.2), mTile); v.rotation.y = -s * Math.PI / 2; v.position.set(s * CW / 2, CH / 2, VZ / 2); cadd(v);
    // floor coving strip
    var cv = new THREE.Mesh(box(.02, .1, -CZ1), mSteelDk); cv.position.set(s * (CW / 2 - .01), .05, CZ1 / 2); cadd(cv);
  });
  var vc = new THREE.Mesh(new THREE.PlaneGeometry(CW, VZ), mCeilC); vc.rotation.x = Math.PI / 2; vc.position.set(0, CH, VZ / 2); cadd(vc);
  // entry wall (tiled outside) & exit wall, both with door openings
  var ew = wallWithHole(CW, CH, -.8, .8, 2.32, mTile, [3, 3]); ew.position.set(0, 0, CZ0 + .002); cadd(ew);
  var ewi = wallWithHole(CW, CH, -.8, .8, 2.32, mPanel, [3, 1]); ewi.rotation.y = Math.PI; ewi.position.set(0, 0, CZ0 - .002); cadd(ewi);
  var xw = wallWithHole(CW, CH, -.8, .8, 2.32, mPanel, [3, 1]); xw.position.set(0, 0, CZ1); cadd(xw);
  // steel door frames
  [CZ0, CZ1].forEach(function(z){
    [[-.84, 1.16, .08, 2.36], [.84, 1.16, .08, 2.36]].forEach(function(b){ var m = new THREE.Mesh(box(b[2], b[3], .14), mSteel); m.position.set(b[0], b[1], z); cadd(m); });
    var t = new THREE.Mesh(box(1.76, .08, .14), mSteel); t.position.set(0, 2.36, z); cadd(t);
  });
  // drain channel
  var dr = new THREE.Mesh(box(.16, .006, -CZ1 - .6), mSteelDk); dr.position.set(0, .003, CZ1 / 2); cadd(dr);
  // rails + ceiling hangers
  [-.8, .8].forEach(function(x){
    var r = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, -CZ1 - .4, 14), mSteel); r.rotation.x = Math.PI / 2; r.position.set(x, 2.56, CZ1 / 2); cadd(r);
    for (var z = -.6; z > CZ1 + .3; z -= 1.6){ var h = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, CH - 2.56, 8), mSteelDk); h.position.set(x, (CH + 2.56) / 2, z); cadd(h); }
  });
  // LED light bars
  [-1.25, 0, 1.25].forEach(function(x, i){
    for (var z = -1.2; z > CZ1 + .5; z -= 2.2){
      var b = new THREE.Mesh(box(.09, .03, 1.5), new THREE.MeshBasicMaterial({ color: 0xffffff })); b.position.set(x * .9, CH - .02, z); cadd(b);
      var gl = new THREE.Mesh(new THREE.PlaneGeometry(.7, 2.2), addMat({ map: tCold, opacity: .3, color: 0xe6f3ff })); gl.rotation.x = Math.PI / 2; gl.position.set(x * .9, CH - .04, z); cadd(gl);
    }
  });
  // vestibule light
  var vb = new THREE.Mesh(box(.5, .03, .5), new THREE.MeshBasicMaterial({ color: 0xfffaf0 })); vb.position.set(0, CH - .02, 1.4); cadd(vb);
})();

/* --- signs (canvas) --- */
function signTex(lines, w, h, bg, fg, accent){
  return ctex(w, h, function(g){
    g.clearRect(0, 0, w, h);
    if (bg){ g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = accent; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); }
    lines.forEach(function(L){ g.fillStyle = L.c || fg; g.font = L.f; g.textAlign = "center"; g.textBaseline = "middle"; if (L.ls){ g.letterSpacing = L.ls; } g.fillText(L.t, w / 2, L.y); });
  });
}
var tSignCold = signTex([
  { t: "ملحمة نصار", f: "700 92px Amiri, 'Noto Naskh Arabic', serif", y: 92, c: "#b5121b" },
  { t: "NASSAR BUTCHERY  ·  COLD ROOM", f: "500 40px Montserrat, Helvetica, sans-serif", y: 186, c: "#2a1a14", ls: "6px" }
], 1024, 240, "#f7f4ef", "#2a1a14", "#b5121b");
var signC = plane(1.5, .35, new THREE.MeshBasicMaterial({ map: tSignCold, color: 0xf2f2f2 }), 0, 2.62, CZ0 + .02); cold.add(signC);
var tThermo = signTex([{ t: "❄  غرفة التبريد  ❄", f: "700 54px Amiri, 'Noto Naskh Arabic', serif", y: 64, c: "#d9f1ff" }, { t: "FRESH BALADI LAMB", f: "500 30px Montserrat, Helvetica, sans-serif", y: 130, c: "#9fd3f5", ls: "5px" }], 512, 170, "#10202b", "#d9f1ff", "#2f5970");
var thermo = plane(.62, .2, new THREE.MeshBasicMaterial({ map: tThermo }), 0, 2.58, CZ1 + .02); cold.add(thermo);
var tSignIn = signTex([{ t: "Every lamb, cut by hand · كل يوم طازج", f: "italic 400 40px 'Playfair Display', Georgia, serif", y: 60, c: "#2a1a14" }], 1024, 120, null, "#2a1a14");
var signIn = plane(1.5, .18, new THREE.MeshBasicMaterial({ map: tSignIn, transparent: true }), -CW / 2 + .01, 2.15, -4.2, 0, Math.PI / 2, 0); cold.add(signIn);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ [tSignCold, tThermo, tSignIn].forEach(function(t){ t.userData.redraw(); }); });

/* --- PVC strip curtains --- */
var tStrip = ctex(64, 256, function(g, w, h){
  var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(160,200,220,.9)"); gr.addColorStop(.12, "rgba(210,232,244,.35)"); gr.addColorStop(.5, "rgba(230,244,252,.22)"); gr.addColorStop(.88, "rgba(210,232,244,.35)"); gr.addColorStop(1, "rgba(160,200,220,.9)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h); for (var k = 0; k < 40; k++){ g.fillStyle = "rgba(255,255,255," + Math.random() * .12 + ")"; g.fillRect(Math.random() * w, Math.random() * h, 1, 20 + Math.random() * 60); }
});
var stripGeo = new THREE.PlaneGeometry(.2, 2.28); stripGeo.translate(0, -1.14, 0);
var curtains = [];
function curtain(z, dir){
  var strips = [];
  for (var i = 0; i < 9; i++){
    var m = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ map: tStrip, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .1, metalness: 0, envMap: envCold, envMapIntensity: 1.4, color: 0xffffff }));
    m.position.set(-.72 + i * .18, 2.31, z + (i % 2 ? .006 : -.006)); m.renderOrder = 2; cold.add(m);
    strips.push({ m: m, x: m.position.x, a: 0, va: 0, b: 0, vb: 0 });
  }
  curtains.push({ z: z, s: strips, dir: dir });
}
curtain(CZ0, -1); curtain(CZ1 + .02, -1);

/* --- the lambs --- */
var C_FAT = col("#eadfcc"), C_FAT2 = col("#dcc4a6"), C_MEAT = col("#a3352d"), C_MEATDK = col("#5e1512"), C_BONE = col("#efe4d4"), C_RIB = col("#e3c9b0"), C_PINK = col("#bf6655"), C_STAMP = col("#5d3a86");
function carcassGeo(seed){
  var P = [], C = [], U = [], I = [], cc = new THREE.Color();
  var sc = .94 + seed * .1, L = .8 * sc;
  function grid(nu, nv, fn){
    var base = P.length / 3;
    for (var i = 0; i <= nu; i++) for (var j = 0; j <= nv; j++){ var r = fn(i / nu, j / nv); P.push(r[0], r[1], r[2]); C.push(r[3].r, r[3].g, r[3].b); U.push(j / nv, i / nu); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++){ var a = base + i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  function key(arr, u){ for (var i = 1; i < arr.length; i++){ if (u <= arr[i][0]){ var t = smooth((u - arr[i - 1][0]) / (arr[i][0] - arr[i - 1][0])); return lerp(arr[i - 1][1], arr[i][1], t); } } return arr[arr.length - 1][1]; }
  var AW = [[0, .1], [.07, .155], [.2, .118], [.36, .13], [.56, .168], [.76, .16], [.9, .1], [1, .06]];
  var BB = [[0, .07], [.08, .115], [.2, .075], [.38, .085], [.56, .1], [.76, .105], [.9, .075], [1, .05]];
  var BF = [[0, .07], [.1, .1], [.22, .06], [.4, .06], [.6, .07], [.8, .085], [.92, .07], [1, .05]];
  var nu = MOBILE ? 40 : 64, nv = MOBILE ? 28 : 44;
  // body (u: rump -> neck, v: around; +z = opened belly)
  grid(nu, nv, function(u, v){
    var ph = v * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
    var a = key(AW, u) * sc, bb = key(BB, u) * sc, bf = key(BF, u) * sc;
    var cav = smooth(seg(u, .2, .32)) * (1 - smooth(seg(u, .82, .93)));
    var x = a * s, y = -u * L, z, isCav = 0, rib = 0;
    if (c > 0){
      var k = cav * Math.pow(c, .7);
      z = bf * c - k * (bf + .45 * bb);
      rib = Math.pow(Math.max(0, Math.cos((u - .3) * Math.PI * 2 * 11)), 3) * smooth(seg(u, .34, .42)) * (1 - smooth(seg(u, .74, .8)));
      z += k * rib * .014;
      isCav = smooth(seg(c, .25, .5)) * cav;
    } else {
      z = bb * c - .012 * Math.pow(-c, 40);   // spine ridge
    }
    x *= 1 + (fbm(u * 6, v * 9, seed * 9) - .5) * .12;
    var n = fbm(x * 14 + seed * 3, y * 14, z * 14);
    cc.copy(C_FAT).lerp(C_FAT2, smooth(seg(n, .35, .65)));
    cc.lerp(C_PINK, smooth(seg(n, .58, .72)) * .7);
    var edge = cav * smooth(1 - Math.abs(c) * 5) * (c > -.05 ? 1 : 0);
    cc.lerp(C_MEAT, edge * .9);
    if (isCav > 0){ var cv = new THREE.Color().copy(C_MEATDK).lerp(C_MEAT, fbm(u * 20, v * 20, seed) * .6).lerp(C_RIB, rib * .85); cc.lerp(cv, isCav); }
    if (u > .93){ cc.lerp(C_MEAT, smooth(seg(u, .93, 1))); }
    var st = Math.hypot((u - .48) * 2.2, (v - .7) * 3.4); if (st < .08) cc.lerp(C_STAMP, .55 * smooth((.08 - st) / .03));
    return [x, y, z, cc.clone()];
  });
  // neck cut cap
  grid(6, nv, function(u, v){ var ph = v * Math.PI * 2, r = 1 - u, a = AW[AW.length - 1][1] * sc * r, b = .05 * sc * r; cc.copy(C_MEATDK).lerp(C_BONE, smooth(seg(1 - r, .7, .95)) * .9); return [a * Math.sin(ph), -L - .01 * (1 - r), b * Math.cos(ph), cc.clone()]; });
  // rump cap
  grid(6, nv, function(u, v){ var ph = v * Math.PI * 2, r = 1 - u, a = .1 * sc * r, b = .07 * sc * r; cc.copy(C_FAT2); return [a * Math.sin(ph), .02 * (1 - r), b * Math.cos(ph), cc.clone()]; });
  // fat tail (liyeh)
  grid(14, 22, function(u, v){ var th = u * Math.PI, ph = v * Math.PI * 2; var x = Math.sin(th) * Math.cos(ph) * .075 * sc, y = Math.cos(th) * .1 * sc - .05, z = Math.sin(th) * Math.sin(ph) * .055 * sc - .1 * sc;
    var n = fbm(x * 20, y * 20, z * 20 + seed); cc.copy(C_FAT).lerp(col("#f4ead9"), .5).lerp(C_PINK, smooth(seg(n, .6, .75)) * .35); return [x, y, z, cc.clone()]; });
  // hind legs
  [-1, 1].forEach(function(sd){
    var T = new THREE.Vector3(sd * .15 * sc, .3 * sc, -.01), B = new THREE.Vector3(sd * .075 * sc, -.03, -.005);
    var RL = [[0, .02], [.18, .026], [.4, .052], [.62, .074], [.86, .084], [1, .08]];
    grid(MOBILE ? 18 : 28, MOBILE ? 14 : 20, function(u, v){
      var ph = v * Math.PI * 2, r = key(RL, u) * sc, p = new THREE.Vector3().lerpVectors(T, B, u);
      p.x += sd * Math.sin(u * Math.PI) * .03;
      var x = p.x + Math.sin(ph) * r * (1 + (fbm(u * 5, v * 7, seed + sd) - .5) * .2), z = p.z + Math.cos(ph) * r * .82, y = p.y;
      var n = fbm(x * 16, y * 16, z * 16 + sd);
      cc.copy(C_MEAT).lerp(C_PINK, .4).lerp(C_FAT, smooth(seg(n, .45, .62)) * (Math.cos(ph) < 0 ? .9 : .55));
      cc.lerp(C_BONE, smooth(seg(.2 - u, 0, .1)));
      return [x, y, z, cc.clone()];
    });
    grid(4, 12, function(u, v){ var ph = v * Math.PI * 2, r = .02 * sc * (1 - u); cc.copy(C_BONE); return [T.x + Math.sin(ph) * r, T.y + .004, T.z + Math.cos(ph) * r * .82, cc.clone()]; });
  });
  // forelegs
  [-1, 1].forEach(function(sd){
    var T = new THREE.Vector3(sd * .085 * sc, -.62 * L / .8, -.02), B = new THREE.Vector3(sd * .11 * sc, -.62 * L / .8 - .2 * sc, .1);
    grid(MOBILE ? 12 : 18, 14, function(u, v){ var ph = v * Math.PI * 2, r = lerp(.05, .022, u) * sc, p = new THREE.Vector3().lerpVectors(T, B, u);
      var x = p.x + Math.sin(ph) * r, y = p.y, z = p.z + Math.cos(ph) * r; var n = fbm(x * 18, y * 18, z * 18);
      cc.copy(C_PINK).lerp(C_FAT, smooth(seg(n, .45, .6)) * .7).lerp(C_MEAT, smooth(seg(u, .85, 1))); return [x, y, z, cc.clone()]; });
    grid(4, 12, function(u, v){ var ph = v * Math.PI * 2, r = .022 * sc * (1 - u); cc.copy(u > .5 ? C_BONE : C_MEATDK); return [B.x + Math.sin(ph) * r, B.y - .003, B.z + Math.cos(ph) * r, cc.clone()]; });
    grid(4, 12, function(u, v){ var ph = v * Math.PI * 2, r = .05 * sc * (1 - u); cc.copy(C_PINK); return [T.x + Math.sin(ph) * r, T.y + .003, T.z + Math.cos(ph) * r, cc.clone()]; });
  });
  var g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
var mLamb = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, metalness: 0, clearcoat: .3, clearcoatRoughness: .38, sheen: .3, sheenRoughness: .5, sheenColor: col("#ffd9cc"), bumpMap: tMeatBump, bumpScale: 1.6, side: THREE.DoubleSide, envMap: envCold, envMapIntensity: .55 });
var lambGeos = [carcassGeo(.1), carcassGeo(.55), carcassGeo(.9)];
var hookGeo = mergeInto([
  [new THREE.CylinderGeometry(.026, .026, .03, 16), M(0, 0, 0, Math.PI / 2, 0, 0)],          // trolley wheel
  [new THREE.CylinderGeometry(.006, .006, .16, 8), M(0, -.09, 0)],                           // hanger rod
  [new THREE.TorusGeometry(.03, .006, 8, 18, Math.PI * 1.4), M(0, -.19, 0, 0, 0, -Math.PI * .2)],   // S-hook
  [new THREE.CylinderGeometry(.008, .008, .36, 10), M(0, -.22, 0, 0, 0, Math.PI / 2)],      // gambrel bar
  [new THREE.CylinderGeometry(.006, .006, .06, 8), M(-.165, -.25, 0)], [new THREE.CylinderGeometry(.006, .006, .06, 8), M(.165, -.25, 0)]
]);
var lambs = [];
[-.8, .8].forEach(function(rx, ri){
  for (var k = 0; k < 7; k++){
    var z = -1.25 - k * 1.05 - (ri ? .5 : 0); if (z < CZ1 + .7) continue;
    var hang = new THREE.Group(); hang.position.set(rx, 2.56 - .022, z); cold.add(hang);
    hang.add(new THREE.Mesh(hookGeo, mSteel));
    var lamb = new THREE.Mesh(lambGeos[(k + ri) % 3], mLamb);
    lamb.position.y = -.27 - .37; lamb.rotation.y = (ri ? -1 : 1) * Math.PI / 2 + (rnd() - .5) * .5; hang.add(lamb);
    var sh = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: tShadow, transparent: true, depthWrite: false, opacity: .5 })); sh.rotation.x = -Math.PI / 2; sh.position.set(rx, .004, z); cold.add(sh);
    lambs.push({ g: hang, ph: rnd() * 7, sp: .5 + rnd() * .4, kick: 0, vk: 0, z: z, x: rx });
  }
});

/* --- cold mist --- */
var NM = MOBILE ? 40 : 70, mistPos = new Float32Array(NM * 3), mist = [];
for (var i = 0; i < NM; i++){ mist.push({ x: (rnd() - .5) * CW, y: rnd() < .7 ? rnd() * .6 : rnd() * 2.6, z: CZ1 + rnd() * (-CZ1 + 1.5), vx: (rnd() - .5) * .05, vz: (rnd() - .5) * .05 }); }
var mistGeo = new THREE.BufferGeometry(); mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));
var mMist = new THREE.PointsMaterial({ map: tSoft, size: 1.3, transparent: true, opacity: .16, depthWrite: false, color: 0xeef6fb, fog: false });
cold.add(new THREE.Points(mistGeo, mMist));

/* --- cold lights --- */
var coldLights = [];
[-2.2, -5.0, -7.6].forEach(function(z){ var l = new THREE.PointLight(0xeaf4ff, 4.2, 7.5, 1.6); l.position.set(0, 2.6, z); cold.add(l); coldLights.push(l); });
var vLight = new THREE.PointLight(0xfff6ea, 5, 4.5, 1.6); vLight.position.set(0, 2.5, 1.4); cold.add(vLight); coldLights.push(vLight);

/* =====================================================================
   2 · THE DINING HALL  (+ the film table)
   ===================================================================== */
var DW = 8, DH = 3.2, DZ0 = CZ1, ZW = -17;          // width, height, front wall z, back wall z
var dining = new THREE.Group(); root.add(dining);
function dadd(m){ dining.add(m); return m; }
/* film camera — the viewpoint the mansaf footage was shot from */
var FILM = { pitch: 33 * D2R, half: 12 * D2R, asp: 16 / 9, h: .81, ty: .7615, wallRow: 172 / 900 };
var depW = FILM.pitch - Math.atan((1 - 2 * FILM.wallRow) * Math.tan(FILM.half));
var filmPos = new THREE.Vector3(0, FILM.ty + FILM.h, ZW + FILM.h / Math.tan(depW));
var filmDir = new THREE.Vector3(0, -Math.sin(FILM.pitch), -Math.cos(FILM.pitch));
var filmCam = new THREE.PerspectiveCamera(FILM.half * 2 / D2R, FILM.asp, .05, 40);
filmCam.position.copy(filmPos); filmCam.lookAt(filmPos.clone().add(filmDir)); filmCam.updateMatrixWorld(); filmCam.updateProjectionMatrix();
var filmVP = new THREE.Matrix4().multiplyMatrices(filmCam.projectionMatrix, filmCam.matrixWorldInverse);

/* the film texture (frames drawn here, cross-blended) */
var FWp = MOBILE ? 1024 : 1600, FHp = Math.round(FWp * 9 / 16);
var filmCv = document.createElement("canvas"); filmCv.width = FWp; filmCv.height = FHp;
var fcx = filmCv.getContext("2d", { alpha: false }); fcx.fillStyle = "#d9c3a8"; fcx.fillRect(0, 0, FWp, FHp);
var tFilm = new THREE.CanvasTexture(filmCv); tFilm.colorSpace = THREE.SRGBColorSpace; tFilm.generateMipmaps = false; tFilm.minFilter = THREE.LinearFilter; tFilm.anisotropy = ANI;
var tint = { cloth: col("#d9c1a6"), clothL: col("#e2cbb0"), clothR: col("#b39780"), wall: col("#c9ae94") };

var projMats = [];
function projMat(base, tintC, rep, lightDir, grad, norm){
  var m = new THREE.ShaderMaterial({
    uniforms: { uFilm: { value: tFilm }, uBase: { value: base }, uVP: { value: filmVP }, uTint: { value: tintC }, uTintL: { value: tint.clothL }, uTintR: { value: tint.clothR }, uRep: { value: new THREE.Vector2(rep[0], rep[1]) }, uOn: { value: 1 }, uDim: { value: 1 }, uGrad: { value: grad }, uNorm: { value: norm }, uMinY: { value: -9 }, uTopF: { value: .3 }, uSideF: { value: .11 }, uL: { value: lightDir || new THREE.Vector3(-.4, .9, .3).normalize() } },
    vertexShader: "varying vec3 vW; varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: [
      "uniform sampler2D uFilm, uBase; uniform mat4 uVP; uniform vec3 uTint, uTintL, uTintR, uL; uniform vec2 uRep; uniform float uOn, uDim, uGrad, uNorm, uMinY, uTopF, uSideF; varying vec3 vW; varying vec3 vN; varying vec2 vUv;",
      "void main(){",
      "  vec4 c = uVP * vec4(vW, 1.);",
      "  vec2 f = c.xy / max(c.w, 1e-4) * .5 + .5;",
      "  float m = step(0., c.w) * step(uMinY, vW.y) * smoothstep(0., uSideF, f.x) * smoothstep(0., uSideF * 1.4, 1. - f.x) * smoothstep(0., .07, f.y) * smoothstep(0., uTopF, 1. - f.y);",
      "  vec3 t = mix(uTint, mix(uTintL, uTintR, smoothstep(-1.2, 1.2, vW.x)), uGrad);",
      "  float lam = .86 + .14 * max(dot(normalize(vN), uL), 0.);",
      "  float sh = 1. + .05 * sin(vW.x * 3.1 + vW.z * 2.3) * sin(vW.x * 1.3 - vW.z * 4.1);",
      "  vec3 base = texture2D(uBase, vUv * uRep).rgb * uNorm * t * lam * sh * uDim;",
      "  vec3 film = texture2D(uFilm, clamp(f, 0., 1.)).rgb;",
      "  gl_FragColor = vec4(mix(base, film, m * uOn), 1.);",
      "  #include <colorspace_fragment>",
      "}"].join("\n")
  });
  projMats.push(m); return m;
}
var mClothP = projMat(tLinen, tint.cloth, [3, 3], new THREE.Vector3(-.3, 1, .2).normalize(), 1, 1 / .62);
var mDrapeP = projMat(tLinen, tint.cloth, [3, 1], new THREE.Vector3(-.3, 1, .6).normalize(), 1, 1 / .66); mDrapeP.uniforms.uOn.value = 0;
var mWallP = projMat(tPlaster, tint.wall, [4, 2], new THREE.Vector3(0, 0, 1), 0, 1 / .64);
mWallP.uniforms.uMinY.value = FILM.ty - .002;

(function(){
  // floor, ceiling, walls
  var f = new THREE.Mesh(new THREE.PlaneGeometry(DW, DZ0 - ZW), mOak); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, (DZ0 + ZW) / 2); dadd(f);
  var c = new THREE.Mesh(new THREE.PlaneGeometry(DW, DZ0 - ZW), mCeilW); c.rotation.x = Math.PI / 2; c.position.set(0, DH, (DZ0 + ZW) / 2); dadd(c);
  for (var bz = DZ0 - .5; bz > ZW; bz -= 1.25){ var bm = new THREE.Mesh(box(DW, .18, .16), mBeam); bm.position.set(0, DH - .09, bz); dadd(bm); }
  var bl = new THREE.Mesh(box(.2, .22, DZ0 - ZW), mBeam); bl.position.set(-DW / 2 + .1, DH - .11, (DZ0 + ZW) / 2); dadd(bl);
  var br = bl.clone(); br.position.x = DW / 2 - .1; dadd(br);
  var lw = new THREE.Mesh(uvScale(new THREE.PlaneGeometry(DZ0 - ZW, DH), 2, 1), mPlaster); lw.rotation.y = Math.PI / 2; lw.position.set(-DW / 2, DH / 2, (DZ0 + ZW) / 2); dadd(lw);
  var rw = lw.clone(); rw.rotation.y = -Math.PI / 2; rw.position.x = DW / 2; dadd(rw);
  var fw = wallWithHole(DW, DH, -.8, .8, 2.32, mPlaster, [4, 1]); fw.rotation.y = Math.PI; fw.position.set(0, 0, DZ0 - .003); dadd(fw);
  // back wall carries the film projection (its lower strip is in the shot)
  var bwg = new THREE.PlaneGeometry(DW, DH); var bw = new THREE.Mesh(bwg, mWallP); bw.position.set(0, DH / 2, ZW); dadd(bw);
  // wainscot + skirting on side walls
  [-1, 1].forEach(function(s){ var sk = new THREE.Mesh(box(.03, .12, DZ0 - ZW), mWalnut); sk.position.set(s * (DW / 2 - .015), .06, (DZ0 + ZW) / 2); dadd(sk); });
})();

/* arched windows on the left wall + sunlight */
var tWin = ctex(256, 512, function(g, w, h){
  g.clearRect(0, 0, w, h);
  var r = w / 2 - 8;
  function arch(){ g.beginPath(); g.moveTo(8, h - 8); g.lineTo(8, r + 8); g.arc(w / 2, r + 8, r, Math.PI, 0); g.lineTo(w - 8, h - 8); g.closePath(); }
  var sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#fff8ea"); sky.addColorStop(.6, "#ffe9c4"); sky.addColorStop(1, "#f6d7a6");
  arch(); g.fillStyle = sky; g.fill();
  g.save(); arch(); g.clip(); g.strokeStyle = "#4a2f1c"; g.lineWidth = 10;
  for (var x = w / 3; x < w; x += w / 3){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (var y = h * .38; y < h; y += h * .2){ g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.restore(); arch(); g.lineWidth = 16; g.strokeStyle = "#3a2414"; g.stroke();
});
var tSun = ctex(256, 512, function(g, w, h){
  g.clearRect(0, 0, w, h); var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,226,170,.9)"); gr.addColorStop(1, "rgba(255,226,170,.35)");
  g.fillStyle = gr; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = "rgba(0,0,0,1)"; g.globalCompositeOperation = "destination-out";
  for (var x = w / 3; x < w; x += w / 3) g.fillRect(x - 6, 0, 12, h); for (var y = h * .38; y < h; y += h * .2) g.fillRect(0, y - 6, w, 12);
});
var tShaft = ctex(64, 256, function(g, w, h){ var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(255,230,180,0)"); gr.addColorStop(.5, "rgba(255,230,180,.6)"); gr.addColorStop(1, "rgba(255,230,180,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); var v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = v; g.fillRect(0, 0, w, h); });
var winMats = [];
[-10.6, -13.0, -15.4].forEach(function(z){
  var wm = new THREE.MeshBasicMaterial({ map: tWin, transparent: true, color: 0xffffff }); winMats.push(wm);
  var wmesh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), wm); wmesh.rotation.y = Math.PI / 2; wmesh.position.set(-DW / 2 + .012, 1.55, z); dadd(wmesh);
  var sill = new THREE.Mesh(box(.12, .05, 1.1), mWalnut); sill.position.set(-DW / 2 + .06, .54, z); dadd(sill);
  var sun = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.3), addMat({ map: tSun, opacity: .26, color: 0xffe0b0 }));
  sun.rotation.x = -Math.PI / 2; sun.rotation.z = -.5; sun.position.set(-DW / 2 + 1.6, .006, z + .5); dadd(sun);
  for (var k = 0; k < 2; k++){ var sh = new THREE.Mesh(new THREE.PlaneGeometry(.9, 3.1), addMat({ map: tShaft, opacity: .11, color: 0xffe2b4, side: THREE.DoubleSide })); sh.position.set(-DW / 2 + .9 + k * .25, 1.35, z + .25 + k * .2); sh.rotation.set(0, Math.PI / 2 - .5, .62); dadd(sh); }
});

/* brand lettering on the right wall + the seal over the main table */
var tBrand = signTex([{ t: "مطعم نصار المركزي", f: "700 130px Amiri, 'Noto Naskh Arabic', serif", y: 120, c: "#9c7330" }, { t: "CENTRAL NASSAR · AMMAN", f: "500 44px Montserrat, Helvetica, sans-serif", y: 250, c: "#6f5235", ls: "14px" }], 1400, 300, null, "#9c7330");
var brand = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .69), new THREE.MeshStandardMaterial({ map: tBrand, transparent: true, roughness: .35, metalness: .6, envMap: envWarm, envMapIntensity: 1 })); brand.rotation.y = -Math.PI / 2; brand.position.set(DW / 2 - .01, 2.2, -12.8); dadd(brand);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ tBrand.userData.redraw(); });
/* ---------------------------------------------------------------------
   THE NASSAR SIGNATURE WALL
   The house logo over the main table, built like a real sign-maker's
   piece: a dark walnut-lacquer plaque in a polished brass tray, the red
   arabesque disc in glossy acrylic and the "نصّار" calligraphy in raised
   brass letters standing 2.5cm proud, halo-lit from behind. A picture
   light washes it from above and a slow glint sweeps across the brass.
   It wakes up (halo + glow) as you walk towards it.
   --------------------------------------------------------------------- */
var sig = null;
if (ctx.logo && ctx.logo.ink && ctx.logo.red){
  sig = (function(L){
    var G = new THREE.Group(); G.position.set(0, 2.05, ZW); dadd(G);
    var PW = 2.3, PH = 1.34, LW = 1.86, LH = LW * 663 / 1280;
    function rrect(w, h, r){
      var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
    }
    function mesh(geo, mat, z){ var m = new THREE.Mesh(geo, mat); m.position.z = z; G.add(m); return m; }
    // polished brass tray (shows as a rim around the plaque)
    mesh(new THREE.ExtrudeGeometry(rrect(PW + .08, PH + .08, .11), { depth: .03, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 12 }), mBrass, .004);
    // the plaque: deep walnut under black lacquer
    var tPl = tWalnut.clone(); tPl.needsUpdate = true; tPl.wrapS = tPl.wrapT = THREE.RepeatWrapping; tPl.repeat.set(.42, 1.6);
    var mPlaque = new THREE.MeshStandardMaterial({ map: tPl, color: 0x3b2a20, roughness: .42, metalness: .05, envMap: envWarm, envMapIntensity: .6 });
    mesh(new THREE.ExtrudeGeometry(rrect(PW, PH, .085), { depth: .04, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 2, curveSegments: 12 }), mPlaque, .012);
    var F = .012 + .04 + .005;                        // plaque face
    // fine brass inlay line around the face
    var inl = rrect(PW - .12, PH - .12, .055); inl.holes.push(rrect(PW - .136, PH - .136, .047));
    mesh(new THREE.ShapeGeometry(inl, 12), mBrass, F + .0012);
    // halo light spilling onto the plaque from behind the letters
    var mHalo = new THREE.MeshBasicMaterial({ map: L.halo, color: 0xffa85a, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    mesh(new THREE.PlaneGeometry(LW * 446 / 350, LH * 277 / 181), mHalo, F + .002);
    // picture-light wash, brightest under the lamp
    var tWash = ctex(128, 256, function(g, w, h){
      g.clearRect(0, 0, w, h);
      var r = g.createRadialGradient(w / 2, -h * .08, 4, w / 2, -h * .08, h * 1.05);
      r.addColorStop(0, "rgba(255,226,180,.6)"); r.addColorStop(.5, "rgba(255,210,150,.28)"); r.addColorStop(1, "rgba(255,200,140,0)");
      g.fillStyle = r; g.fillRect(0, 0, w, h);
    });
    var mWash = new THREE.MeshBasicMaterial({ map: tWash, color: 0xffe0b8, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending });
    mesh(new THREE.PlaneGeometry(PW - .02, PH - .02), mWash, F + .0016);
    // letter returns: stacked silhouettes = 2.4cm of bronze edge seen at an angle
    var mSide = new THREE.MeshStandardMaterial({ map: L.mask || L.ink, color: 0x2a190e, roughness: .45, metalness: .7, envMap: envWarm, envMapIntensity: .6, alphaTest: .5 });
    var gL = new THREE.PlaneGeometry(LW, LH);
    for (var k = 0; k < 6; k++) mesh(gL, mSide, F + .004 + k * .004);
    // faces
    var FZ = F + .028;
    var mRed = new THREE.MeshStandardMaterial({ map: L.red, color: 0xa3101a, roughness: .38, metalness: .05, envMap: envWarm, envMapIntensity: .55, emissive: 0x5c0710, emissiveMap: L.red, emissiveIntensity: .25, alphaTest: .35, alphaToCoverage: true });
    mesh(gL, mRed, FZ);
    var mInk = new THREE.MeshStandardMaterial({ map: L.ink, color: 0xe2b260, roughness: .22, metalness: 1, envMap: envWarm, envMapIntensity: 1.55, emissive: 0x3a2408, emissiveMap: L.ink, emissiveIntensity: .3, alphaTest: .35, alphaToCoverage: true });
    mesh(gL, mInk, FZ + .0006);
    // the glint that travels across the brass
    var mGlint = new THREE.ShaderMaterial({
      uniforms: { uInk: { value: L.ink }, uRed: { value: L.red }, uP: { value: -1 }, uI: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: [
        "uniform sampler2D uInk, uRed; uniform float uP, uI; varying vec2 vUv;",
        "void main(){",
        "  float a = texture2D(uInk, vUv).a + texture2D(uRed, vUv).a * .3;",
        "  float x = vUv.x + (vUv.y - .5) * .5;",
        "  float b = exp(-pow((x - uP) * 7., 2.)) * .8 + exp(-pow((x - uP + .05) * 26., 2.));",
        "  gl_FragColor = vec4(vec3(1., .87, .62) * a * b * uI, 1.);",
        "  #include <colorspace_fragment>",
        "}"].join("\n"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    mesh(gL, mGlint, FZ + .0012);
    // brass picture light above the plaque
    var LY = PH / 2 + .1, LZ = F + .2;
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1.25, 20), mBrass); bar.rotation.z = Math.PI / 2; bar.position.set(0, LY, LZ); G.add(bar);
    var lip = new THREE.Mesh(new THREE.BoxGeometry(1.2, .006, .03), new THREE.MeshBasicMaterial({ color: 0xfff0d2 })); lip.position.set(0, LY - .021, LZ + .004); G.add(lip);
    [-.38, .38].forEach(function(x){
      var arm = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, LZ, 10), mBrass); arm.rotation.x = Math.PI / 2; arm.position.set(x, LY + .01, LZ / 2); G.add(arm);
      var rose = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .012, 18), mBrass); rose.rotation.x = Math.PI / 2; rose.position.set(x, LY + .01, .006); G.add(rose);
    });
    var pl = new THREE.PointLight(0xffd3a0, 1.6, 2.4, 2); pl.position.set(0, LY + .15, LZ + .9); G.add(pl);
    var hb = 0;
    return {
      tick: function(t, dt, cam){
        var d = Math.hypot(cam.x, cam.z - ZW);
        var on = .35 + .65 * (1 - smooth(seg(d, 2.8, 8)));
        hb += (on - hb) * Math.min(1, dt * 2.5);
        var br = .93 + .07 * Math.sin(t * 1.25);
        mHalo.opacity = hb * .42 * br;
        mWash.opacity = .06 + .08 * hb;
        mRed.emissiveIntensity = .08 + .16 * hb;
        mInk.emissiveIntensity = .15 + .25 * hb;
        pl.intensity = .25 + .55 * hb;
        var c = (t % 7.5) / 7.5;
        mGlint.uniforms.uP.value = -.35 + c * 2.4;
        mGlint.uniforms.uI.value = .4 * hb;
      }
    };
  })(ctx.logo);
} else if (ctx.seal){
  var seal = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshStandardMaterial({ map: ctx.seal, transparent: true, color: 0xc09048, roughness: .35, metalness: .8, envMap: envWarm, envMapIntensity: 1.1 }));
  seal.position.set(0, 2.05, ZW + .012); dadd(seal);
}

/* --- furniture --- */
var legGeo = new THREE.LatheGeometry([[.0, 0], [.03, 0], [.03, .06], [.022, .1], [.026, .2], [.018, .42], [.024, .52], [.028, .6], [.028, .68], [.0, .68]].map(function(p){ return new THREE.Vector2(p[0], p[1]); }), 14);
function chairGeo(){
  var parts = [];
  parts.push([box(.46, .045, .44), M(0, .45, 0)]);
  [[-.2, -.19], [.2, -.19], [-.2, .19], [.2, .19]].forEach(function(p){ parts.push([box(.035, .45, .035), M(p[0], .225, p[1])]); });
  [-.2, .2].forEach(function(x){ parts.push([box(.04, .52, .04), M(x, .45 + .26, .2, -.08, 0, 0)]); });
  [.62, .76, .9].forEach(function(y, i){ parts.push([box(.42, i === 2 ? .07 : .04, .022), M(0, y, .2 + (y - .45) * .08 * -1 + .02, -.08, 0, 0)]); });
  [[0, .14, -.19], [0, .14, .19]].forEach(function(p){ parts.push([box(.4, .022, .022), M(p[0], p[1], p[2])]); });
  [-.2, .2].forEach(function(x){ parts.push([box(.022, .022, .38), M(x, .14, 0)]); });
  return mergeInto(parts);
}
var gChair = chairGeo(), gSeat = box(.4, .02, .38);
function chair(x, z, ry){
  var c = new THREE.Mesh(gChair, mWalnut); c.position.set(x, 0, z); c.rotation.y = ry; dadd(c);
  var s = new THREE.Mesh(gSeat, mRush); s.position.set(0, .48, 0); c.add(s);
  var sh = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ map: tShadow, transparent: true, depthWrite: false, opacity: .55 })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, .004, z); dadd(sh);
  return c;
}
function table(x, z, w, d, withTop){
  var g = new THREE.Group(); g.position.set(x, 0, z); dining.add(g);
  if (withTop !== false){ var top = new THREE.Mesh(box(w, .05, d), mWalnut); top.position.y = .735; g.add(top); }
  var ap = new THREE.Mesh(box(w - .16, .09, d - .16), mWalnut); ap.position.y = .665; g.add(ap);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(s){ var l = new THREE.Mesh(legGeo, mWalnut); l.position.set(s[0] * (w / 2 - .09), 0, s[1] * (d / 2 - .09)); g.add(l); });
  var sh = new THREE.Mesh(new THREE.PlaneGeometry(w + .9, d + .9), new THREE.MeshBasicMaterial({ map: tShadow, transparent: true, depthWrite: false, opacity: .7 })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, .004, z); dining.add(sh);
  return g;
}
// side tables, set for guests
[[-2.45, -11.6], [2.45, -11.6], [-2.45, -14.3], [2.45, -14.3]].forEach(function(p, i){
  table(p[0], p[1], 1.5, .85);
  chair(p[0] - 1.0, p[1], Math.PI / 2 + (i % 2 ? .12 : -.08)); chair(p[0] + 1.0, p[1], -Math.PI / 2 + (i % 2 ? -.1 : .06));
  chair(p[0] - .35, p[1] + .7, Math.PI + .05); chair(p[0] + .38, p[1] + .72, Math.PI - .1);
  chair(p[0] - .35, p[1] - .7, 0); chair(p[0] + .36, p[1] - .72, .08);
  [[-.38, .18], [.38, .18], [-.38, -.18], [.38, -.18]].forEach(function(q){ var pl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .1, .02, 28), mCeramic); pl.position.set(p[0] + q[0], .77, p[1] + q[1]); dadd(pl); });
  var gl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, .1, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .25, roughness: .05, envMap: envWarm, envMapIntensity: 1.5, side: THREE.DoubleSide })); gl.position.set(p[0] + .05, .81, p[1]); dadd(gl);
});
// THE table: against the back wall, linen cloth (projection surface)
var TT = { w: 2.5, d: 1.0, cw: 1.95 };
table(0, ZW + TT.d / 2, TT.w, TT.d);
(function(){
  var top = new THREE.Mesh(new THREE.PlaneGeometry(TT.cw, TT.d + .02), mClothP); top.rotation.x = -Math.PI / 2; top.position.set(0, FILM.ty, ZW + TT.d / 2 - .01); dadd(top);
  var drapeF = new THREE.Mesh(new THREE.PlaneGeometry(TT.cw, .26), mDrapeP); drapeF.position.set(0, FILM.ty - .13, ZW + TT.d + .004); dadd(drapeF);
  [-1, 1].forEach(function(s){ var dS = new THREE.Mesh(new THREE.PlaneGeometry(TT.d + .02, .26), mDrapeP); dS.rotation.y = s * Math.PI / 2; dS.position.set(s * TT.cw / 2, FILM.ty - .13, ZW + TT.d / 2); dadd(dS); });
})();
chair(-1.55, ZW + .5, Math.PI / 2); chair(1.55, ZW + .5, -Math.PI / 2);
chair(-.98, ZW + 1.42, Math.PI + .25); chair(1.0, ZW + 1.45, Math.PI - .3);

/* brass lanterns */
var lanternGeo = new THREE.LatheGeometry([[.0, .0], [.06, .0], [.12, .08], [.14, .2], [.12, .32], [.07, .38], [.03, .46], [.012, .5], [0, .52]].map(function(p){ return new THREE.Vector2(p[0], p[1]); }), 18);
var lanterns = [];
[[-1.52, 2.2, -16.4], [1.52, 2.2, -16.4], [-2.45, 2.35, -12.9], [2.45, 2.35, -12.9]].forEach(function(p){
  var g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); dadd(g);
  var shell = new THREE.Mesh(lanternGeo, new THREE.MeshStandardMaterial({ color: 0xb98a3a, roughness: .35, metalness: 1, envMap: envWarm, envMapIntensity: 1.2, wireframe: false, side: THREE.DoubleSide, transparent: true, opacity: .92 })); g.add(shell);
  var chain = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, DH - p[1] - .5, 6), mBrass); chain.position.y = .52 + (DH - p[1] - .5) / 2; g.add(chain);
  var core = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1cf })); core.position.y = .2; g.add(core);
  var gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: tGlow, color: 0xffd9a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 })); gl.scale.set(1.1, 1.1, 1); gl.position.y = .2; g.add(gl);
  lanterns.push({ g: g, glow: gl, ph: rnd() * 6 });
});
var warmLights = [];
[[0, 2.1, -15.9, 6], [-1.52, 2.1, -16.2, 2.2], [1.52, 2.1, -16.2, 2.2], [-2.45, 2.2, -12.9, 6], [2.45, 2.2, -12.9, 6], [0, 2.4, -10.2, 4]].forEach(function(p){ var l = new THREE.PointLight(0xffc98f, p[3], 7, 1.5); l.position.set(p[0], p[1], p[2]); dining.add(l); warmLights.push(l); });
var sunL = new THREE.DirectionalLight(0xffe2b8, 1.6); sunL.position.set(-6, 5, -12); sunL.target.position.set(0, 0, -13); dining.add(sunL); dining.add(sunL.target);
var hemi = new THREE.HemisphereLight(0xeaf4ff, 0x8a949a, 1.4); root.add(hemi);

/* dust motes in the sunlight */
var ND = MOBILE ? 50 : 110, dustPos = new Float32Array(ND * 3), dust = [];
for (i = 0; i < ND; i++) dust.push({ x: -DW / 2 + .4 + rnd() * 2.6, y: .4 + rnd() * 2.4, z: -10 - rnd() * 6.5, ph: rnd() * 7 });
var dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
var mDust = new THREE.PointsMaterial({ map: tGlow, size: .028, color: 0xffe2b0, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
dining.add(new THREE.Points(dustGeo, mDust));
/* steam rising from the tray (fades out once the film takes over) */
var NSt = 26, stPos = new Float32Array(NSt * 3), steam = [];
for (i = 0; i < NSt; i++) steam.push({ life: rnd(), x: 0, y: 0, z: 0 });
var stGeo = new THREE.BufferGeometry(); stGeo.setAttribute("position", new THREE.BufferAttribute(stPos, 3));
var mSteamT = new THREE.PointsMaterial({ map: tSoft, size: .32, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false });
dining.add(new THREE.Points(stGeo, mSteamT));
var trayC = (function(){ // tray centre on the table, from the film (image ~ 878, 479)
  var v = new THREE.Vector3(878 / 1600 * 2 - 1, 1 - 479 / 900 * 2, .5).unproject(filmCam).sub(filmPos).normalize();
  var t = (FILM.ty - filmPos.y) / v.y; return filmPos.clone().addScaledVector(v, t);
})();

/* =====================================================================
   camera path (door progress .40 -> 1)
   ===================================================================== */
function axis(t){ return filmPos.clone().addScaledVector(filmDir, -t); }
var KEYS = [
  [.40, [0, 1.62, 2.4], [0, 1.58, -4]],
  [.47, [0, 1.6, 1.55], [0, 1.6, -4]],
  [.525, [0, 1.58, -.15], [.15, 1.5, -4]],
  [.585, [.06, 1.55, -2.5], [-.85, 1.45, -3.7]],
  [.645, [-.06, 1.55, -4.9], [.85, 1.5, -6.1]],
  [.695, [0, 1.6, -7.3], [0, 1.55, -11]],
  [.745, [0, 1.62, -9.7], [-.4, 1.35, -14]],
  [.80, [-1.2, 1.95, -11.6], [-.1, 1.0, -16.2]],
  [.855, [-.25, 2.6, -13.0], null],
  [.90, null, null, 1.15],
  [.955, null, null, 0]
];
var camPts = [], lookPts = [], times = [];
KEYS.forEach(function(k){
  times.push(k[0]);
  var p = k[1] ? new THREE.Vector3(k[1][0], k[1][1], k[1][2]) : axis(k[3]);
  if (!k[1] && k[3] == null) p = axis(2.4);
  camPts.push(p);
  var l = k[2] ? new THREE.Vector3(k[2][0], k[2][1], k[2][2]) : p.clone().addScaledVector(filmDir, 3);
  lookPts.push(l);
});
camPts[8] = axis(2.35); lookPts[8] = camPts[8].clone().addScaledVector(filmDir, 3);
var camCurve = new THREE.CatmullRomCurve3(camPts, false, "centripetal", .5), lookCurve = new THREE.CatmullRomCurve3(lookPts, false, "centripetal", .5);
function keyT(p){
  if (p <= times[0]) return 0; var n = times.length;
  for (var i = 1; i < n; i++) if (p <= times[i]) return (i - 1 + (p - times[i - 1]) / (times[i] - times[i - 1])) / (n - 1);
  return 1;
}
/* hero-view framing: s = half-height of the view in frame units (1 = the frame fills the height) */
function coverS(aspect){ return Math.min(1, FILM.asp / aspect); }
function zoom0(aspect){ return aspect < 1 ? .5 : .62; }
function fovFor(s){ return 2 * Math.atan(s * Math.tan(FILM.half)) / D2R; }
var tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3();
function camAt(pS, aspect, out){
  setFeather(.3, .11);
  var t = keyT(pS);
  camCurve.getPoint(t, tmpP); lookCurve.getPoint(t, tmpL);
  var endFov = fovFor(coverS(aspect) / zoom0(aspect));
  var walkFov = aspect < 1 ? 66 : 50;
  var fov = lerp(walkFov, endFov, smooth(seg(pS, .8, .93)));
  if (pS >= .955){ tmpP.copy(filmPos); tmpL.copy(filmPos).add(filmDir); fov = endFov; }
  out.pos.copy(tmpP); out.look.copy(tmpL); out.fov = fov;
  return out;
}
function heroRect(p, W, H){
  var aspect = W / H, sc = coverS(aspect), z0 = zoom0(aspect);
  var zin = easeIO(seg(p, .015, .15)), zout = 0;
  var zoom = lerp(z0, 1.05, zin); zoom = lerp(zoom, aspect < 1 ? .62 : .72, zout);
  var s = sc / zoom, hw = s * aspect / FILM.asp;
  var cx = (aspect < 1 ? .12 : 0) * Math.max(0, 1 - hw) * zin * (1 - zout);
  return { s: s, hw: hw, cx: cx, cy: 0 };
}
function setFeather(top, side){ projMats.forEach(function(m){ m.uniforms.uTopF.value = top; m.uniforms.uSideF.value = side; }); }
function heroCamera(camera, p, W, H){
  var r = heroRect(p, W, H), cover = easeIO(seg(p, .015, .15));
  setFeather(lerp(.3, .015, cover), lerp(.11, .05, cover));
  var n = camera.near, T = n * Math.tan(FILM.half), R = T * FILM.asp;
  camera.position.copy(filmPos); camera.up.set(0, 1, 0); camera.lookAt(tmpL.copy(filmPos).add(filmDir));
  camera.projectionMatrix.makePerspective((r.cx - r.hw) * R, (r.cx + r.hw) * R, (r.cy + r.s) * T, (r.cy - r.s) * T, n, camera.far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

/* =====================================================================
   film frames
   ===================================================================== */
var lastKey = "", tinted = false;
function pickImg(imgs, i){ for (var d = 0; d < imgs.length; d++){ var a = imgs[i - d], b = imgs[i + d]; if (a && a.complete && a.naturalWidth) return a; if (b && b.complete && b.naturalWidth) return b; } return null; }
function sampleTints(){
  try {
    var s = document.createElement("canvas"); s.width = 64; s.height = 36; var g = s.getContext("2d"); g.drawImage(filmCv, 0, 0, 64, 36);
    var d = g.getImageData(0, 0, 64, 36).data;
    function avg(x0, y0, x1, y1){ var r = 0, gg = 0, b = 0, n = 0; for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++){ var k = (y * 64 + x) * 4; r += d[k]; gg += d[k + 1]; b += d[k + 2]; n++; } return new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace); }
    tint.clothL.copy(avg(0, 12, 5, 34)); tint.clothR.copy(avg(58, 22, 64, 34)); tint.cloth.copy(avg(6, 31, 58, 36)); tint.wall.copy(avg(2, 3, 62, 6));
    tinted = true;
  } catch(e){}
}
function drawFrame(f){
  var imgs = window.__CN_IMGS__; if (!imgs || !imgs.length) return false;
  var N = imgs.length; f = clamp(f, 0, N - 1);
  var i = Math.floor(f), mix = Math.round((f - i) * 24) / 24, key = i + "|" + mix;
  if (key === lastKey) return true;
  var a = pickImg(imgs, i); if (!a) return false;
  var b = i + 1 < N ? imgs[i + 1] : null;
  fcx.globalAlpha = 1; fcx.drawImage(a, 0, 0, FWp, FHp);
  if (b && b.complete && b.naturalWidth && mix > 0){ fcx.globalAlpha = mix; fcx.drawImage(b, 0, 0, FWp, FHp); fcx.globalAlpha = 1; }
  tFilm.needsUpdate = true; lastKey = key;
  if (!tinted && i === 0) sampleTints();
  return true;
}

/* =====================================================================
   per-frame
   ===================================================================== */
var fogCold = col(0xdfe9ef), fogWarm = col(0xd8bfa0);
function update(o){
  var t = o.clock, dt = o.dt, cam = o.camera.position, inCold = cam.z > CZ1 - .4;
  if (sig) sig.tick(t, dt, cam);
  // lambs sway; a breeze when you pass
  lambs.forEach(function(L){
    var near = Math.exp(-Math.pow(cam.z - L.z, 2) * 1.6) * Math.exp(-Math.pow(cam.x - L.x, 2) * 1.2);
    L.vk += ((near * o.speed * 1.6) - L.kick) * 6 * dt; L.kick += L.vk * dt; L.vk *= Math.exp(-2.2 * dt);
    L.g.rotation.z = Math.sin(t * L.sp + L.ph) * .018 + L.kick * .12 * Math.sign(L.x);
    L.g.rotation.x = Math.sin(t * L.sp * .7 + L.ph * 2) * .014 - L.kick * .05;
    L.g.rotation.y = Math.sin(t * .23 + L.ph) * .12;
  });
  // curtains part around the camera
  curtains.forEach(function(Cu){
    var dz = cam.z - Cu.z, near = Math.exp(-dz * dz * 5);
    Cu.s.forEach(function(S){
      var dx = S.x - cam.x, w = Math.exp(-dx * dx * 6) * near;
      var tA = w * (dz > 0 ? -1 : 1) * -1.05, tB = Math.sign(dx || .001) * w * .5;
      S.va += ((tA - S.a) * 30 - S.va * 5) * dt; S.a += S.va * dt;
      S.vb += ((tB - S.b) * 30 - S.vb * 5) * dt; S.b += S.vb * dt;
      S.m.rotation.x = -S.a; S.m.rotation.z = S.b + Math.sin(t * 1.3 + S.x * 9) * .01;
    });
  });
  // mist
  for (var i = 0; i < NM; i++){ var m = mist[i]; m.x += m.vx * dt; m.z += m.vz * dt; if (m.x < -CW / 2 || m.x > CW / 2) m.vx *= -1; if (m.z > 1.5 || m.z < CZ1) m.vz *= -1; mistPos[i * 3] = m.x + Math.sin(t * .3 + i) * .1; mistPos[i * 3 + 1] = m.y + Math.sin(t * .2 + i * 2) * .05; mistPos[i * 3 + 2] = m.z; }
  mistGeo.attributes.position.needsUpdate = true;
  for (i = 0; i < ND; i++){ var d = dust[i]; dustPos[i * 3] = d.x + Math.sin(t * .15 + d.ph) * .2; dustPos[i * 3 + 1] = d.y + Math.sin(t * .11 + d.ph * 3) * .25; dustPos[i * 3 + 2] = d.z + Math.cos(t * .13 + d.ph) * .2; }
  dustGeo.attributes.position.needsUpdate = true;
  mDust.opacity = .55 + .25 * Math.sin(t * .7);
  // steam from the tray (only while the camera approaches, not over the film)
  var stOn = o.steam;
  for (i = 0; i < NSt; i++){ var s = steam[i]; s.life += dt * .25; if (s.life > 1){ s.life = 0; s.x = trayC.x + (rnd() - .5) * .5; s.z = trayC.z + (rnd() - .5) * .35; s.y = trayC.y + .08; } stPos[i * 3] = s.x + Math.sin(t + i) * .03 * s.life; stPos[i * 3 + 1] = s.y + s.life * .55; stPos[i * 3 + 2] = s.z; }
  stGeo.attributes.position.needsUpdate = true; mSteamT.opacity = stOn * .16;
  lanterns.forEach(function(L){ var f = .92 + .05 * Math.sin(t * 3.1 + L.ph) + .03 * Math.sin(t * 7.7 + L.ph * 2); L.glow.material.opacity = .85 * f; });
  // light & fog follow which room you're in
  var w = smooth(seg(-cam.z, -CZ1 - .6, -CZ1 + 1.4));
  o.scene.fog.color.copy(fogCold).lerp(fogWarm, w);
  o.scene.fog.near = lerp(2.5, 9, w); o.scene.fog.far = lerp(15, 40, w);
  hemi.color.set(0xeaf4ff).lerp(col(0xffe6c8), w); hemi.groundColor.set(0x8a949a).lerp(col(0x6b4a33), w); hemi.intensity = lerp(.95, 1.05, w);
  coldLights.forEach(function(l, k){ l.intensity = (k === 3 ? 3 : 4.2) * (1 - w * .9); });
  warmLights.forEach(function(l, k){ l.intensity = (k === 0 ? 7 : k === 3 ? 4 : 6) * (.15 + .85 * w); });
  sunL.intensity = 1.6 * (.2 + .8 * w);
  cold.visible = w < .999 || cam.z > CZ1 - 2; dining.visible = w > .001 || cam.z < CZ0 - 4;
}

var API = { root: root, cold: cold, dining: dining, lambs: lambs, filmCam: filmCam, filmPos: filmPos, filmDir: filmDir, trayCenter: trayC,
  camAt: camAt, heroCamera: heroCamera, heroRect: heroRect, drawFrame: drawFrame, update: update, film: tFilm };
return API;
};
