/* =====================================================================
   CENTRAL NASSAR — THE DOOR  (3D storefront entrance · three.js)
   The real storefront photo, rebuilt in depth: extruded channel-letter sign,
   protruding frame with its red LED strip, recessed kitchen & butchery rooms
   behind the glass, and a pair of hinged glass doors with the etched seal.
   Scroll: approach -> the doors swing open (spring physics) -> step inside.

   Extension point for the interior (future chapters):
     window.CNDoor.on("open"|"close"|"enter"|"leave"|"frame", fn)
     window.CNDoor.inside   -> THREE.Group placed inside the kitchen room (storefront plate)
     window.CNDoor.interior -> the 3D interior (cold room, dining hall, film table) built in inside.js
     "room" event: {room:"store"|"cold"|"dining"|"film"}; the hero film is drawn by this renderer
     window.CNDoor.timeline -> the scroll phases (0..1 of the door runway)
     window.CNDoor.scene / .camera / .THREE
   Every event is also dispatched on window as  CustomEvent("cn:door", {detail:{type,...}})
   ===================================================================== */
(function(){
"use strict";
var A = window.__NASSAR_DOOR__, THREE = window.THREE;
var section = document.getElementById("door"), stage = document.getElementById("doorStage");
if (!A || !section || !stage) return;
var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- public API (events + hooks for what comes after the door) ---------- */
var listeners = {};
var API = window.CNDoor = {
  THREE: THREE, progress: 0, state: "outside",
  timeline: { ui: [.006, .067], approach: [.0126, .176], open: [.117, .226], openR: [.126, .234], enter: [.209, .36], flood: [.30, .37], welcome: [.345, .37, .425, .45], reveal: [.43, .475],
              coldRoom: [.475, .745], dining: [.745, .955], film: [.955, 1] },
  on: function(n, f){ (listeners[n] = listeners[n] || []).push(f); return API; },
  off: function(n, f){ listeners[n] = (listeners[n] || []).filter(function(x){ return x !== f; }); return API; }
};
function emit(n, d){
  (listeners[n] || []).slice().forEach(function(f){ try { f(d); } catch(e){ console.error(e); } });
  if (n !== "frame"){ try { window.dispatchEvent(new CustomEvent("cn:door", { detail: Object.assign({ type: n }, d || {}) })); } catch(e){} }
}

/* ---------- DOM ---------- */
var glHost = document.getElementById("doorGl"), slot = document.getElementById("doorSlot");
var q = function(s){ return stage.querySelector(s); }, qa = function(s){ return [].slice.call(stage.querySelectorAll(s)); };
var ui = { side: qa('[data-door="side"]'), head: q('[data-door="head"]'), foot: q('[data-door="foot"]') };
var chaps = qa(".dr-chap").map(function(el){ return { el: el, a: parseFloat(el.dataset.in), b: parseFloat(el.dataset.out) }; });
var vigEl = q(".dr-vig"), lightEl = q(".dr-light"), veilEl = q(".dr-veil"), welEl = q(".dr-welcome"), chEl = q(".dr-ch"), chItems = [].slice.call(chEl.children), cueBar = document.getElementById("doorCueBar");

/* ---------- WebGL check / fallback ---------- */
var gl_ok = false;
try { var tc = document.createElement("canvas"); gl_ok = !!(THREE && window.WebGLRenderingContext && (tc.getContext("webgl2") || tc.getContext("webgl"))); } catch(e){}
if (!gl_ok){
  var fb = new Image(); fb.className = "dr-fallback"; fb.alt = ""; fb.src = __cnSrc(A.photo);
  stage.insertBefore(fb, stage.querySelector(".door-ui")); stage.classList.add("dr-ready");
  return;
}

/* ---------- helpers ---------- */
var G = A.geo, S = 500, CX = (G.FX0 + G.FX1) / 2, GY = G.GY;
function X(px){ return (px - CX) / S; }
function Y(py){ return (GY - py) / S; }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function seg(v, r){ return clamp((v - r[0]) / (r[1] - r[0]), 0, 1); }
function easeIO(t){ t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function lerp(a, b, t){ return a + (b - a) * t; }
function damp(cur, target, k, dt){ return cur + (target - cur) * (1 - Math.exp(-k * dt)); }

var MAXANI = 8, pending = 0, started = false, begin = function(){};
function loadTex(b64, mime){
  pending++;
  var img = new Image(), t = new THREE.Texture(img);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  img.onload = function(){ t.needsUpdate = true; if (--pending <= 0) begin(); };
  img.onerror = img.onload;
  img.src = (window.__CN_OFFLINE__ && window.__CN_OFFLINE__[b64]) || __cnSrc(b64, mime);
  return t;
}
function canvasTex(w, h, draw, repeat){
  var c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI;
  if (repeat){ t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function radialTex(stops, sy){
  return canvasTex(128, 128 * (sy || 1), function(g, w, h){
    g.save(); g.scale(1, sy || 1);
    var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(function(s){ gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.restore();
  });
}
function quad(p, uv, mat, cols){
  var g = new THREE.BufferGeometry(), pos = [], u = [], c = [];
  [0,1,2, 0,2,3].forEach(function(i){
    pos.push(p[i][0], p[i][1], p[i][2]);
    if (uv) u.push(uv[i][0], uv[i][1]);
    if (cols){ var k = new THREE.Color(cols[i]); c.push(k.r, k.g, k.b); }
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2));
  if (cols) g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
/* rectangle in photo pixels -> quad at depth z */
function rect(x0, y0, x1, y1, z, mat, uv){
  return quad([[X(x0),Y(y1),z],[X(x1),Y(y1),z],[X(x1),Y(y0),z],[X(x0),Y(y0),z]], uv || [[0,0],[1,0],[1,1],[0,1]], mat);
}
var ADD = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
            blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
function add(o){ return Object.assign(o, ADD); }
var dimMats = [];   // follow the "lights on" intro
function basic(o, base){ var m = new THREE.MeshBasicMaterial(o); m.userData.base = (base == null ? 1 : base); m.userData.col = m.color.clone(); dimMats.push(m); return m; }
function glow(o){ return new THREE.MeshBasicMaterial(add(Object.assign({ transparent: true, opacity: 0, depthWrite: false }, o))); }

/* ===================================================================== */
var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
try { MAXANI = Math.min(16, renderer.capabilities.getMaxAnisotropy()); } catch(e){}
glHost.appendChild(renderer.domElement);

var scene = new THREE.Scene();
var camera = new THREE.PerspectiveCamera(24, 1, 0.04, 60);
var world = new THREE.Group(); scene.add(world);
var store = new THREE.Group(); world.add(store);
API.scene = scene; API.camera = camera; API.store = store; API.renderer = renderer;

var tFacade = loadTex(A.facade), tIntL = loadTex(A.interiorL), tIntR = loadTex(A.interiorR),
    tRelief = loadTex(A.relief), tGlow = loadTex(A.glow), tSeal = loadTex(A.seal),
    tLogo = A.logoInk ? { red: loadTex(A.logoRed), ink: loadTex(A.logoInk), mask: loadTex(A.logoMask), halo: loadTex(A.logoHalo) } : null;
var FW = G.FX1 - G.FX0, FH = GY - G.FY0;
function fuv(px, py){ return [(px - G.FX0) / FW, 1 - (py - G.FY0) / FH]; }

/* ----- facade: the real photograph, openings cut out ----- */
var mFacade = basic({ map: tFacade, alphaTest: .5 });
store.add(rect(G.FX0, G.FY0, G.FX1, GY, 0, mFacade, [fuv(G.FX0, GY), fuv(G.FX1, GY), fuv(G.FX1, G.FY0), fuv(G.FX0, G.FY0)]));

/* the protruding outer frame (with its red LED strip) gets real depth */
var mSide = basic({ color: 0x1d1f23 }), mSideHi = basic({ color: 0x3a3d43 });
function block(x0, x1, y0, y1, d){
  store.add(quad([[X(x0),Y(y1),d],[X(x1),Y(y1),d],[X(x1),Y(y0),d],[X(x0),Y(y0),d]], [fuv(x0,y1), fuv(x1,y1), fuv(x1,y0), fuv(x0,y0)], mFacade));
  store.add(quad([[X(x0),Y(y1),0],[X(x0),Y(y1),d],[X(x0),Y(y0),d],[X(x0),Y(y0),0]], null, mSide));
  store.add(quad([[X(x1),Y(y1),d],[X(x1),Y(y1),0],[X(x1),Y(y0),0],[X(x1),Y(y0),d]], null, mSide));
  store.add(quad([[X(x0),Y(y0),d],[X(x1),Y(y0),d],[X(x1),Y(y0),0],[X(x0),Y(y0),0]], null, mSideHi));
  store.add(quad([[X(x0),Y(y1),0],[X(x1),Y(y1),0],[X(x1),Y(y1),d],[X(x0),Y(y1),d]], null, mSide));
}
var FD = .05;
block(G.FX0, 60, G.FY0, GY, FD); block(1055, G.FX1, G.FY0, GY, FD); block(60, 1055, G.FY0, 30, FD);
/* the building box behind the facade */
var BD = .78, mBox = basic({ color: 0x141518 });
store.add(quad([[X(G.FX0),0,-BD],[X(G.FX0),0,0],[X(G.FX0),Y(G.FY0),0],[X(G.FX0),Y(G.FY0),-BD]], null, mBox));
store.add(quad([[X(G.FX1),0,0],[X(G.FX1),0,-BD],[X(G.FX1),Y(G.FY0),-BD],[X(G.FX1),Y(G.FY0),0]], null, mBox));
store.add(quad([[X(G.FX0),Y(G.FY0),0],[X(G.FX1),Y(G.FY0),0],[X(G.FX1),Y(G.FY0),-BD],[X(G.FX0),Y(G.FY0),-BD]], null, mSideHi));

/* ----- 3D channel-letter sign: stacked cut-outs = real extrusion ----- */
var R = G.R;
var mHalo = glow({ map: tGlow, color: 0xfff0d2 });
store.add(rect(R[0] - 8, R[1] - 8, R[2] + 8, R[3] + 8, .0015, mHalo));
for (var li = 0; li < 7; li++){
  var zz = .004 + li * .0052, f = li === 6 ? 1 : .38 + li * .06;
  store.add(rect(R[0], R[1], R[2], R[3], zz, basic({ map: tRelief, alphaTest: .45 }, f)));
}

/* ----- the rooms behind the glass: real recesses ----- */
var interiorMats = [];
function interiorMat(tex){
  var m = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uDim: { value: .2 }, uWarm: { value: 0 }, uT: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: [
      "uniform sampler2D map; uniform float uDim, uWarm, uT; varying vec2 vUv;",
      "void main(){",
      "  vec3 col = texture2D(map, vUv).rgb * uDim;",
      "  col = mix(col, col * vec3(1.07,1.,.9) + vec3(.05,.035,.015), uWarm);",
      "  gl_FragColor = vec4(col, 1.);",
      "  #include <colorspace_fragment>",
      "}"].join("\n")
  });
  interiorMats.push(m); return m;
}
function room(O, IB, DZ, tex, c){
  var g = new THREE.Group(); store.add(g);
  var kz = 1.085, ox = (O[0] + O[2]) / 2, oy = (O[1] + O[3]) / 2;
  function kx(px){ return X(ox + (px - ox) * kz); } function ky(py){ return Y(oy + (py - oy) * kz); }
  g.add(quad([[kx(IB[0]),ky(IB[3]),-DZ],[kx(IB[2]),ky(IB[3]),-DZ],[kx(IB[2]),ky(IB[1]),-DZ],[kx(IB[0]),ky(IB[1]),-DZ]], [[0,0],[1,0],[1,1],[0,1]], interiorMat(tex)));
  var m = basic({ vertexColors: true, side: THREE.DoubleSide });
  var xl = X(O[0]), xr = X(O[2]), yb = Y(O[3]), yt = Y(O[1]);
  g.add(quad([[xl,yb,-DZ],[xl,yb,0],[xl,yt,0],[xl,yt,-DZ]], null, m, c.l));
  g.add(quad([[xr,yb,0],[xr,yb,-DZ],[xr,yt,-DZ],[xr,yt,0]], null, m, c.r));
  g.add(quad([[xl,yt,0],[xr,yt,0],[xr,yt,-DZ],[xl,yt,-DZ]], null, m, c.t));
  g.add(quad([[xl,yb,-DZ],[xr,yb,-DZ],[xr,yb,0],[xl,yb,0]], null, m, c.b));
  return g;
}
var DZL = .62, DZR = .46;
var kitchen = room(G.OL, G.IL, DZL, tIntL, {
  l: ["#dfe2e4","#9ea3a7","#b2b7bb","#eef1f2"], r: ["#a3a8ac","#dadde0","#eceff0","#b9bdc1"],
  t: ["#c9ced1","#c9ced1","#f8fafb","#f8fafb"], b: ["#d4d6d7","#d4d6d7","#9c9fa2","#9c9fa2"] });
var butchery = room(G.OR, G.IR, DZR, tIntR, {
  l: ["#c9cccf","#8e9296","#a2a6aa","#d6d9dc"], r: ["#94989c","#c6c9cc","#d8dbde","#a4a8ac"],
  t: ["#b5b9bc","#b5b9bc","#e6e9eb","#e6e9eb"], b: ["#c4c6c8","#c4c6c8","#8d9093","#8d9093"] });
/* the slot for everything that will happen inside (future chapters add to this) */
var inside = new THREE.Group(); inside.name = "inside";
inside.position.set(X((G.OL[0] + G.OL[2]) / 2), Y(G.OL[3]), -DZL / 2); kitchen.add(inside);
API.inside = inside; API.rooms = { kitchen: kitchen, butchery: butchery }; API.toWorld = function(px, py, z){ var v = new THREE.Vector3(X(px), Y(py), z || 0); return store.localToWorld(v); };

/* ----- the 3D interior beyond the doors (inside.js) ----- */
scene.fog = new THREE.Fog(0xdfe9ef, 100, 200);
var IN = null;
try { IN = window.CNInside ? window.CNInside({ THREE: THREE, renderer: renderer, seal: tSeal, logo: tLogo, mobile: innerWidth < 760 }) : null; } catch(e){ console.error(e); IN = null; }
if (IN){ scene.add(IN.root); API.interior = IN; }
var filmHost = document.getElementById("film"), heroStage = document.getElementById("stage");
var heroP = 0, heroVis = false, camOut = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50 }, prevCam = new THREE.Vector3(), camSpeed = 0, room = "store";

/* ----- aluminium frames (anthracite), real depth ----- */
var mAlu = basic({ color: 0x2a2d32 }), mAluHi = basic({ color: 0x4a4e55 });
function bar(x0, y0, x1, y1, z0, z1){
  var w = X(x1) - X(x0), h = Y(y0) - Y(y1), d = z1 - z0;
  var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mAlu, mAlu, mAluHi, mAlu, mAlu, mAlu]);
  b.position.set((X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, (z0 + z1) / 2); store.add(b);
}
// left opening
bar(110, 462, 530, 472, -.02, .022); bar(110, 757, 530, 764, -.02, .026);
bar(110, 462, 121, 764, -.02, .022); bar(522, 462, 530, 764, -.02, .022);
bar(170, 472, 192, 757, -.02, .02);  bar(455, 472, 475, 757, -.02, .02);
// right opening
bar(632, 458, 1035, 464, -.02, .022); bar(632, 757, 1035, 764, -.02, .026);
bar(632, 458, 640, 764, -.02, .022);  bar(1025, 458, 1035, 764, -.02, .022);
bar(640, 489, 1025, 507, -.02, .02);  bar(912, 507, 922, 757, -.02, .02); bar(882, 464, 892, 489, -.02, .02);

/* ----- glass: reflections move with your point of view ----- */
var glassMats = [];
function glassMat(tint){
  var m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uOp: { value: 1 }, uSweep: { value: -9 }, uTint: { value: tint || 0 } },
    vertexShader: "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: [
      "uniform float uT, uOp, uSweep, uTint; varying vec2 vUv; varying vec3 vW;",
      "void main(){",
      "  float d = vW.x*1.1 + vW.y*.6 - cameraPosition.x*.42 - cameraPosition.y*.1 + uT*.012;",
      "  float s1 = exp(-pow((fract(d*.55)-.5)*16.,2.));",
      "  float s2 = exp(-pow((fract(d*.55+.19)-.5)*44.,2.));",
      "  float sw = exp(-pow((vW.x*.8 + vW.y*.5 - uSweep)*9.,2.));",
      "  float top = smoothstep(.5,1.,vUv.y)*.07;",
      "  float r = s1*.12 + s2*.09 + sw*.4 + top;",
      "  vec3 c = mix(vec3(.05,.06,.07), mix(vec3(.86,.92,.96), vec3(1.,.96,.88), max(s1, sw)), clamp(r/(r+uTint+.001),0.,1.));",
      "  gl_FragColor = vec4(c, (.02 + r + uTint) * uOp);",
      "}"].join("\n")
  });
  glassMats.push(m); return m;
}
[[121,472,170,757],[475,472,522,757],[640,507,912,757],[640,464,882,489],[892,464,1025,489]].forEach(function(r){
  store.add(rect(r[0], r[1], r[2], r[3], .004, glassMat(0)));
});

/* ----- THE DOUBLE DOORS: hinged at the mullions, swing inward ----- */
var D = G.DOOR, mid = (D[0] + D[2]) / 2, wL = X(mid) - X(D[0]), dyb = Y(D[3]), dyt = Y(D[1]), DT = .011, DH = dyt - dyb;
var DTW = 512, DTH = Math.round(DTW * DH / wL);
var stile = .1, railT = .055, railB = .13;   // fractions of the leaf
var tLeaf = canvasTex(DTW, DTH, function(g, w, h){
  var base = g.createLinearGradient(0, 0, w, 0);
  base.addColorStop(0, "#24272b"); base.addColorStop(.5, "#33373c"); base.addColorStop(1, "#202327");
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (var k = 0; k < 7000; k++){ g.fillStyle = "rgba(255,255,255," + (Math.random() * .025) + ")"; g.fillRect(Math.random() * w, Math.random() * h, 1, 3); }
  // edge bevels
  g.lineWidth = 6; g.strokeStyle = "rgba(255,255,255,.14)"; g.strokeRect(3, 3, w - 6, h - 6);
  g.lineWidth = 2; g.strokeStyle = "rgba(0,0,0,.6)"; g.strokeRect(1, 1, w - 2, h - 2);
  var gx0 = w * stile, gx1 = w * (1 - stile), gy0 = h * railT, gy1 = h * (1 - railB);
  // rebate + rubber gasket around the glass
  g.lineWidth = 10; g.strokeStyle = "rgba(255,255,255,.08)"; g.strokeRect(gx0 - 9, gy0 - 9, gx1 - gx0 + 18, gy1 - gy0 + 18);
  g.lineWidth = 6; g.strokeStyle = "#0b0c0d"; g.strokeRect(gx0 - 3, gy0 - 3, gx1 - gx0 + 6, gy1 - gy0 + 6);
  // brushed-steel kick plate on the bottom rail
  var kp = g.createLinearGradient(0, gy1 + 24, 0, h - 14);
  kp.addColorStop(0, "#c9ccd0"); kp.addColorStop(.5, "#8d9196"); kp.addColorStop(1, "#b9bdc2");
  g.fillStyle = kp; g.fillRect(18, gy1 + 24, w - 36, h - gy1 - 40);
  for (k = 0; k < 900; k++){ g.fillStyle = "rgba(255,255,255," + (Math.random() * .12) + ")"; g.fillRect(18 + Math.random() * (w - 36), gy1 + 24 + Math.random() * (h - gy1 - 40), 30 + Math.random() * 80, 1); }
  g.clearRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
});
tLeaf.generateMipmaps = true; tLeaf.minFilter = THREE.LinearMipmapLinearFilter;
var mLeaf = basic({ map: tLeaf, alphaTest: .5 }), mLeafBack = basic({ map: tLeaf, alphaTest: .5 }, .8), mLeafEdge = basic({ color: 0x3c4046 });
var mSteel = basic({ color: 0xd3d6da }), mSteelDk = basic({ color: 0x8f9398 });
var sealW = .23, sealH = sealW * (G.SEAL[3] - G.SEAL[1]) / (G.SEAL[2] - G.SEAL[0]), sealY = Y(598);
function leaf(sign){
  // sign = +1: hinge on the left, leaf extends +x; sign = -1: hinge on the right, extends -x
  var g = new THREE.Group(), x0 = 0, x1 = sign * wL;
  var a = Math.min(x0, x1), b = Math.max(x0, x1);
  var uvF = sign > 0 ? [[0,0],[1,0],[1,1],[0,1]] : [[1,0],[0,0],[0,1],[1,1]];
  g.add(quad([[a,dyb,DT],[b,dyb,DT],[b,dyt,DT],[a,dyt,DT]], uvF, mLeaf));
  g.add(quad([[b,dyb,-DT],[a,dyb,-DT],[a,dyt,-DT],[b,dyt,-DT]], [uvF[1],uvF[0],uvF[3],uvF[2]], mLeafBack));
  g.add(quad([[x1,dyb,DT],[x1,dyb,-DT],[x1,dyt,-DT],[x1,dyt,DT]].map(function(p){ return sign > 0 ? p : [p[0],p[1],-p[2]]; }), null, mLeafEdge));
  g.add(quad([[a,dyt,DT],[b,dyt,DT],[b,dyt,-DT],[a,dyt,-DT]], null, mLeafEdge));
  // glass + etched half-seal
  var gx0 = a + wL * stile, gx1 = b - wL * stile, gy0 = dyb + DH * railB, gy1 = dyt - DH * railT;
  g.add(quad([[gx0,gy0,0],[gx1,gy0,0],[gx1,gy1,0],[gx0,gy1,0]], [[0,0],[1,0],[1,1],[0,1]], glassMat(.2)));
  var sm = new THREE.MeshBasicMaterial({ map: tSeal, transparent: true, opacity: 0, depthWrite: false, color: 0xfff6e6 });
  var e0 = sign > 0 ? x1 - sealW / 2 : x1, e1 = sign > 0 ? x1 : x1 + sealW / 2;
  var u0 = sign > 0 ? 0 : .5, u1 = sign > 0 ? .5 : 1;
  [DT * .2, -DT * .2].forEach(function(z){
    g.add(quad([[e0,sealY - sealH/2,z],[e1,sealY - sealH/2,z],[e1,sealY + sealH/2,z],[e0,sealY + sealH/2,z]], [[u0,0],[u1,0],[u1,1],[u0,1]], sm));
  });
  // long brushed-steel pull handles, both faces, near the meeting stile
  var hx = x1 - sign * wL * .2, hy = Y(612), hl = .2;
  [1, -1].forEach(function(s){
    var p = new THREE.Mesh(new THREE.CylinderGeometry(.0058, .0058, hl, 16), mSteel);
    p.position.set(hx, hy, s * (DT + .028)); g.add(p);
    [-hl * .4, hl * .4].forEach(function(o){
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.0034, .0034, .028, 10), mSteelDk);
      st.rotation.x = Math.PI / 2; st.position.set(hx, hy + o, s * (DT + .014)); g.add(st);
    });
  });
  g.userData.seal = sm;
  return g;
}
var doorL = leaf(1), doorR = leaf(-1);
doorL.position.set(X(D[0]), 0, 0); doorR.position.set(X(D[2]), 0, 0);
store.add(doorL); store.add(doorR);
API.doors = { left: doorL, right: doorR };

/* ----- lights: wall-washers under the frame, pucks above the glass, neon strip, sign halo ----- */
var tDot = radialTex([[0,"rgba(255,248,232,1)"],[.18,"rgba(255,228,182,.85)"],[.5,"rgba(255,200,130,.22)"],[1,"rgba(255,200,130,0)"]]);
var tWash = canvasTex(128, 384, function(g, w, h){
  g.save(); g.translate(w / 2, 0); g.scale(1, 3.2);
  var gr = g.createRadialGradient(0, 0, 0, 0, 0, w * .5);
  gr.addColorStop(0, "rgba(255,240,215,.95)"); gr.addColorStop(.25, "rgba(255,226,180,.55)"); gr.addColorStop(.6, "rgba(255,214,160,.16)"); gr.addColorStop(1, "rgba(255,210,150,0)");
  g.fillStyle = gr; g.fillRect(-w / 2, 0, w, h); g.restore();
});
var lamps = [];
G.lightsTop.forEach(function(lx, i){
  var gl = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), glow({ map: tDot }));
  gl.position.set(X(lx), Y(G.lightsTopY + 5), .02); store.add(gl);
  var wash = rect(lx - 95, G.lightsTopY + 4, lx + 95, G.lightsTopY + 300, .003, glow({ map: tWash, color: 0xffe6c4 }));
  store.add(wash);
  lamps.push({ glow: gl.material, wash: wash.material, v: 0, start: .25 + i * .13, w: .36 });
});
G.lightsLow.forEach(function(lx, i){
  var gl = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), glow({ map: tDot }));
  gl.position.set(X(lx), Y(G.lightsLowY + 2), .03); store.add(gl);
  var wash = rect(lx - 55, G.lightsLowY + 4, lx + 55, G.lightsLowY + 150, .008, glow({ map: tWash, color: 0xfff0dc }));
  store.add(wash);
  lamps.push({ glow: gl.material, wash: wash.material, v: 0, start: 1.15 + i * .09, w: .16 });
});
var tStripV = canvasTex(64, 4, function(g, w, h){ var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(255,40,60,0)"); gr.addColorStop(.5, "rgba(255,70,85,1)"); gr.addColorStop(1, "rgba(255,40,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
var mNeon = glow({ map: tStripV, color: 0xff3045 }), mNeonCore = glow({ color: 0xff4a5c });
var RD = G.red, zN = FD + .001;
store.add(rect(RD.l[0] - 16, G.FY0 + 4, RD.l[1] + 16, GY, zN, mNeon)); store.add(rect(RD.l[0], RD.t[0], RD.l[1], GY, zN + .0005, mNeonCore));
store.add(rect(RD.r[0] - 16, G.FY0 + 4, RD.r[1] + 16, GY, zN, mNeon)); store.add(rect(RD.r[0], RD.t[0], RD.r[1], GY, zN + .0005, mNeonCore));
store.add(rect(RD.l[0], RD.t[0] - 14, RD.r[1], RD.t[1] + 14, zN, mNeon, [[0,0],[0,1],[1,1],[1,0]]));
store.add(rect(RD.l[0], RD.t[0], RD.r[1], RD.t[1], zN + .0005, mNeonCore));

/* ----- light pouring out of the open doors ----- */
var shaftMat = new THREE.ShaderMaterial(Object.assign({
  uniforms: { uI: { value: 0 }, uT: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform float uI, uT; varying vec2 vUv; void main(){ float edge = smoothstep(0.,.16,vUv.x)*(1.-smoothstep(.84,1.,vUv.x)); float fall = pow(1.-vUv.y, 1.5); float rays = .78 + .22*sin(vUv.x*36. + uT*.6)*sin(vUv.x*11. - uT*.4); gl_FragColor = vec4(vec3(1.,.9,.72) * uI * .6 * edge * fall * rays, 1.); }"
}, ADD));
store.add(quad([[X(D[0]) + .01, .004, .03],[X(D[2]) - .01, .004, .03],[X(D[2]) + .3, .004, 1.0],[X(D[0]) - .3, .004, 1.0]], [[0,1],[1,1],[1,0],[0,0]], shaftMat));
var mDoorway = glow({ map: radialTex([[0,"rgba(255,240,210,.95)"],[.5,"rgba(255,224,180,.35)"],[1,"rgba(255,214,160,0)"]]) });
store.add(rect(D[0], D[1], D[2], D[3], -.03, mDoorway));

/* ----- pavement + street (a floating diorama) ----- */
var PZ0 = -BD - .04, PZ1 = 1.15, PT = .1, PX0 = X(G.FX0 - 40), PX1 = X(G.FX1 + 40);
var SIDE = .64, CURB = .69;   // z where the sidewalk ends / the road begins
var street = canvasTex(2048, 1024, function(g, w, h){
  function zv(z){ return (z - PZ0) / (PZ1 - PZ0) * h; }  // z -> canvas y (top of canvas = back, uv v=1)
  var ys = zv(SIDE), yc = zv(CURB);
  g.fillStyle = "#c3c0bb"; g.fillRect(0, 0, w, ys);
  var cols = 9, rows = 4, sw = w / cols, sh = ys / rows;
  for (var a = 0; a < cols; a++) for (var b = 0; b < rows; b++){
    var l = 186 + Math.random() * 18 | 0;
    g.fillStyle = "rgb(" + (l + 3) + "," + (l + 1) + "," + (l - 3) + ")"; g.fillRect(a * sw + 3, b * sh + 3, sw - 6, sh - 6);
    for (var k = 0; k < 900; k++){ g.fillStyle = Math.random() > .5 ? "rgba(255,255,255,.06)" : "rgba(60,50,40,.07)"; g.fillRect(a * sw + Math.random() * sw, b * sh + Math.random() * sh, 2, 2); }
  }
  var cg = g.createLinearGradient(0, ys, 0, yc); cg.addColorStop(0, "#d9d6d1"); cg.addColorStop(.35, "#a29f9a"); cg.addColorStop(1, "#6d6b68");
  g.fillStyle = cg; g.fillRect(0, ys, w, yc - ys);
  g.fillStyle = "#4b4c4f"; g.fillRect(0, yc, w, h - yc);
  for (k = 0; k < 26000; k++){ var v = Math.random(); g.fillStyle = v > .5 ? "rgba(255,255,255," + (v * .07) + ")" : "rgba(0,0,0," + (v * .16) + ")"; g.fillRect(Math.random() * w, yc + Math.random() * (h - yc), 2, 2); }
  var yd = zv(.93);
  g.fillStyle = "rgba(235,235,230,.85)";
  for (var x = 40; x < w; x += 300) g.fillRect(x, yd - 6, 170, 12);
});
store.add(quad([[PX0,0,PZ1],[PX1,0,PZ1],[PX1,0,PZ0],[PX0,0,PZ0]], [[0,0],[1,0],[1,1],[0,1]], basic({ map: street })));
var plinth = new THREE.Mesh(new THREE.BoxGeometry(PX1 - PX0, PT, PZ1 - PZ0),
  [basic({ color: 0x2f2f31 }), basic({ color: 0x2f2f31 }), new THREE.MeshBasicMaterial({ visible: false }), basic({ color: 0x1c1c1e }), basic({ color: 0x3b3b3e }), basic({ color: 0x2a2a2c })]);
plinth.position.set((PX0 + PX1) / 2, -PT / 2 - .0005, (PZ0 + PZ1) / 2); store.add(plinth);
var spillTex = canvasTex(256, 256, function(g, w, h){
  var gr = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h);
  gr.addColorStop(0, "rgba(255,228,186,.95)"); gr.addColorStop(.45, "rgba(255,208,150,.35)"); gr.addColorStop(1, "rgba(255,200,140,0)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
var mSpill = glow({ map: spillTex }), mDoorSpill = glow({ map: spillTex });
var spillL = new THREE.Mesh(new THREE.PlaneGeometry(X(G.OL[2]) - X(G.OL[0]) + .25, .55), mSpill); spillL.rotation.x = -Math.PI / 2; spillL.position.set(X((G.OL[0] + G.OL[2]) / 2), .003, .28); store.add(spillL);
var spillR = new THREE.Mesh(new THREE.PlaneGeometry(X(G.OR[2]) - X(G.OR[0]) + .25, .5), mSpill); spillR.rotation.x = -Math.PI / 2; spillR.position.set(X((G.OR[0] + G.OR[2]) / 2), .003, .26); store.add(spillR);
var doorSpill = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.1), mDoorSpill); doorSpill.rotation.x = -Math.PI / 2; doorSpill.position.set(X(mid), .0035, .55); store.add(doorSpill);
var shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), new THREE.MeshBasicMaterial({ map: radialTex([[0,"rgba(42,26,20,.5)"],[.55,"rgba(42,26,20,.22)"],[1,"rgba(42,26,20,0)"]]), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -PT - .01, .2); store.add(shadow);

/* ----- the aroma: steam + warm sparks drifting out of the open doors ----- */
var tSteam = radialTex([[0,"rgba(255,255,255,.55)"],[.4,"rgba(255,255,255,.22)"],[1,"rgba(255,255,255,0)"]]);
var NST = 46, stp = new Float32Array(NST * 3), stv = [];
for (var s0 = 0; s0 < NST; s0++){ stv.push({ life: Math.random(), x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 }); stp[s0 * 3 + 1] = -9; }
var stGeo = new THREE.BufferGeometry(); stGeo.setAttribute("position", new THREE.BufferAttribute(stp, 3));
var mSteam = new THREE.PointsMaterial({ map: tSteam, size: .16, transparent: true, opacity: 0, depthWrite: false, color: 0xfff8ee });
store.add(new THREE.Points(stGeo, mSteam));
var NS = 80, sp = new Float32Array(NS * 3), sv = [];
for (s0 = 0; s0 < NS; s0++){ sv.push({ life: Math.random(), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }); sp[s0 * 3 + 1] = -9; }
var sGeo = new THREE.BufferGeometry(); sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
var mSpark = new THREE.PointsMaterial(add({ map: tDot, size: .032, color: 0xffd79a, transparent: true, opacity: 0, depthWrite: false }));
store.add(new THREE.Points(sGeo, mSpark));

/* ---------- framing ---------- */
var TOPY = Y(G.FY0), TH = TOPY + PT, TW = PX1 - PX0;
store.position.y = -(TOPY - PT) / 2;
var W = 1, H = 1, ph = { x: 0, y: 0, w: 1, h: 1 };
function measure(){
  var r = stage.getBoundingClientRect(), p = slot.getBoundingClientRect();
  if (r.width < 2) return;
  ph.x = (p.left + p.width / 2) - r.left; ph.y = (p.top + p.height / 2) - r.top;
  ph.w = Math.max(160, p.width); ph.h = Math.max(160, p.height);
}
function resize(){
  var r = stage.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  measure();
}
function fitDist(fov){
  var tv = Math.tan(fov * Math.PI / 360);
  var dh = (TH * .5) / tv * (H / ph.h), dw = (TW * .5) / (tv * camera.aspect) * (W / ph.w);
  return Math.max(dh * 1.1, dw * 1.04) + .6;
}
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
window.addEventListener("resize", resize);

/* ---------- pointer parallax ---------- */
var ptr = { x: 0, y: 0 }, ptrS = { x: 0, y: 0 };
window.addEventListener("pointermove", function(e){ ptr.x = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); ptr.y = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); }, { passive: true });

/* ---------- door chime (only after the visitor has interacted with the page) ---------- */
var ac = null, unlocked = false;
function unlock(){ if (unlocked) return; unlocked = true; try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch(e){ ac = null; } }
["pointerdown", "touchstart", "keydown", "wheel"].forEach(function(t){ window.addEventListener(t, unlock, { passive: true, once: true }); });
function chime(){
  if (!ac || ac.state !== "running") return;
  try {
    var t = ac.currentTime;
    [[1318.5, 0, .05], [1760, .12, .04], [1174.7, .26, .035], [587.3, .26, .02]].forEach(function(n){
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = n[0];
      g.gain.setValueAtTime(0, t + n[1]); g.gain.linearRampToValueAtTime(n[2], t + n[1] + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + n[1] + 1.8);
      o.connect(g); g.connect(ac.destination); o.start(t + n[1]); o.stop(t + n[1] + 1.9);
    });
  } catch(e){}
}

/* ---------- scroll progress through the door runway ---------- */
function progress(){ var r = section.getBoundingClientRect(), run = r.height - innerHeight; return run > 10 ? clamp(-r.top / run, 0, 1) : 0; }

/* ---------- loop ---------- */
var clock = 0, last = 0, introT0 = -1, visible = true, running = false;
var pS = 0, aL = 0, vL = 0, aR = 0, vR = 0, flags = { open: false, enter: false }, lastStyle = {};
var vTmp = new THREE.Vector3(), vT = new THREE.Vector3(), vDoor = new THREE.Vector3(), vCam = new THREE.Vector3(), vDir = new THREE.Vector3();
var root = document.documentElement;
function flick(t){
  if (t <= 0) return 0;
  if (REDUCE) return smooth(t / .4);
  if (t < .06) return .85; if (t < .13) return .05; if (t < .19) return .65; if (t < .3) return .1;
  return smooth((t - .3) / .32);
}
function css(el, key, val){
  if (!el) return;
  var id = key + (el.__drid || (el.__drid = Math.random().toString(36).slice(2)));
  if (lastStyle[id] === val) return; lastStyle[id] = val;
  el.style.setProperty(key, val);
}
function spring(a, v, target, dt){
  if (REDUCE) return [target, 0];
  var acc = (target - a) * 42 - v * 10.5; v += acc * dt; a += v * dt;
  if (a < 0){ a = 0; v = -v * .25; }
  return [a, v];
}
var TL = API.timeline;
function frame(now){
  requestAnimationFrame(frame);
  var dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
  if (!visible && !heroVis) return;
  clock += dt;
  if (introT0 < 0 && (root.classList.contains("ready") || REDUCE)) introT0 = clock;
  var it = introT0 < 0 ? 0 : clock - introT0;

  /* scroll -> story */
  var p = progress();
  pS = REDUCE ? p : damp(pS, p, 7, dt);
  var fadeUI = smooth(seg(pS, TL.ui));
  var a = easeIO(seg(pS, TL.approach));
  var oL = seg(pS, TL.open), oR = seg(pS, TL.openR);
  var k = easeIO(seg(pS, TL.enter));
  var rev = smooth(seg(pS, TL.reveal));
  var flood = smooth(seg(pS, TL.flood)) * (1 - rev);
  var veil = 0;
  var wel = smooth(seg(pS, [TL.welcome[0], TL.welcome[1]])) * (1 - smooth(seg(pS, [TL.welcome[2], TL.welcome[3]])));

  /* lights on (time-based, after the loader lifts) */
  var lampSum = 0, lampW = 0;
  lamps.forEach(function(L, i){
    var v = flick(it - L.start);
    if (!REDUCE && v > .99) v = .95 + .05 * Math.sin(clock * (6 + i * 1.7)) * Math.sin(clock * (1.9 + i * .4));
    L.v = v; lampSum += v * L.w; lampW += L.w;
    L.glow.opacity = v; L.wash.opacity = v * .42;
  });
  var lampsOn = lampSum / lampW;
  var neonT = it - 1.0, neon = neonT <= 0 ? 0 : (REDUCE ? 1 : (neonT < .5 ? (Math.sin(neonT * 70) > .2 ? .9 : .15) : smooth((neonT - .5) / .5)));
  neon *= REDUCE ? 1 : .9 + .1 * Math.sin(clock * 2.3);
  mNeon.opacity = neon * .55; mNeonCore.opacity = neon * .5;
  var signOn = smooth((it - 1.7) / .9) * (REDUCE ? 1 : (it < 1.85 ? (Math.sin(it * 90) > 0 ? 1 : .3) : 1));
  var interiorOn = smooth((it - 2.0) / 1.1);
  var dim = .2 + .62 * lampsOn + .12 * signOn + .08 * neon;
  dimMats.forEach(function(m){ m.color.copy(m.userData.col).multiplyScalar(Math.min(1.08, dim) * m.userData.base); });
  mHalo.opacity = signOn * (REDUCE ? .5 : .45 + .08 * Math.sin(clock * 1.5));

  /* the doors follow the scroll, each with its own little spring */
  var r1 = spring(aL, vL, oL * 1.34, dt); aL = r1[0]; vL = r1[1];
  var r2 = spring(aR, vR, oR * 1.34, dt); aR = r2[0]; vR = r2[1];
  doorL.rotation.y = aL; doorR.rotation.y = -aR;
  var doorOpen = smooth((aL + aR) / 2 / 1.25);
  if (oL > .1 && !flags.open){ flags.open = true; chime(); emit("open", { progress: pS }); }
  if (oL < .02 && flags.open){ flags.open = false; emit("close", { progress: pS }); }
  if (pS > TL.enter[1] && !flags.enter){ flags.enter = true; API.state = "inside"; emit("enter", { progress: pS }); }
  if (pS < TL.enter[1] - .04 && flags.enter){ flags.enter = false; API.state = "outside"; emit("leave", { progress: pS }); }
  doorL.userData.seal.opacity = doorR.userData.seal.opacity = (.35 + .45 * interiorOn) * (1 - k);

  interiorMats.forEach(function(m, i){
    var boost = i === 0 ? doorOpen * .1 + k * .12 : 0;
    m.uniforms.uDim.value = .14 + .86 * interiorOn + boost;
    m.uniforms.uWarm.value = (i === 0 ? doorOpen * .45 + k * .3 : .15 * interiorOn);
    m.uniforms.uT.value = clock;
  });
  mSpill.opacity = interiorOn * .34;
  mDoorSpill.opacity = interiorOn * doorOpen * .95;
  shaftMat.uniforms.uI.value = interiorOn * doorOpen * (1 - k * .5); shaftMat.uniforms.uT.value = clock;
  mDoorway.opacity = interiorOn * doorOpen * .5;
  var sweep = REDUCE ? -9 : lerp(-2.4, 2.6, seg(it, [2.6, 4.6]));
  glassMats.forEach(function(m){ m.uniforms.uT.value = clock; m.uniforms.uOp.value = (.55 + .45 * interiorOn) * (1 - doorOpen * .25); m.uniforms.uSweep.value = sweep; });

  /* steam + sparks out of the open doors */
  var emitOn = doorOpen > .22 && !REDUCE, dx0 = X(D[0] + 20), dxw = X(D[2] - 20) - dx0;
  for (var i2 = 0; i2 < NST; i2++){
    var st = stv[i2]; st.life += dt * .32;
    if (st.life >= 1){
      if (emitOn){ st.life = 0; st.x = dx0 + Math.random() * dxw; st.y = Y(720) + Math.random() * .12; st.z = -.12; st.vx = (Math.random() - .5) * .05; st.vy = .07 + Math.random() * .06; st.vz = .1 + Math.random() * .12; }
      else { st.life = 1; stp[i2 * 3 + 1] = -9; continue; }
    }
    st.x += st.vx * dt; st.y += st.vy * dt; st.z += st.vz * dt;
    stp[i2 * 3] = st.x + Math.sin(clock * 1.3 + i2) * .03; stp[i2 * 3 + 1] = st.y; stp[i2 * 3 + 2] = st.z;
  }
  stGeo.attributes.position.needsUpdate = true;
  mSteam.opacity = damp(mSteam.opacity, emitOn ? .32 * (1 - k * .7) : 0, 2.5, dt);
  for (i2 = 0; i2 < NS; i2++){
    var s = sv[i2]; s.life += dt * .42;
    if (s.life >= 1){
      if (emitOn){ s.life = 0; s.x = dx0 + Math.random() * dxw; s.y = Y(750) + Math.random() * .5; s.z = -.06; s.vx = (Math.random() - .5) * .12; s.vy = .03 + Math.random() * .08; s.vz = .2 + Math.random() * .25; }
      else { s.life = 1; sp[i2 * 3 + 1] = -9; continue; }
    }
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    sp[i2 * 3] = s.x + Math.sin(clock * 2 + i2) * .02; sp[i2 * 3 + 1] = s.y; sp[i2 * 3 + 2] = s.z;
  }
  sGeo.attributes.position.needsUpdate = true;
  mSpark.opacity = damp(mSpark.opacity, emitOn ? .85 : 0, 3, dt);

  /* ---------- which world are we in? storefront -> interior -> the hero film ---------- */
  var heroMode = false;
  if (IN){ var sr = section.getBoundingClientRect(); heroMode = heroVis && sr.bottom <= stage.offsetHeight + .5; }
  var inMode = !!IN && (heroMode || pS >= .40);
  store.visible = !inMode; if (IN) IN.root.visible = inMode;
  if (IN){
    var want = heroMode && filmHost ? filmHost : glHost;
    if (renderer.domElement.parentNode !== want) want.appendChild(renderer.domElement);
    css(stage, "visibility", heroMode ? "hidden" : "visible");
  }
  if (!inMode){
  scene.fog.near = 100; scene.fog.far = 200;
  measure();
  ptrS.x = damp(ptrS.x, ptr.x, 3, dt); ptrS.y = damp(ptrS.y, ptr.y, 3, dt);
  var intro = REDUCE ? 1 : easeIO(seg(it, [0, 2.8]));
  var idle = REDUCE ? 0 : Math.sin(clock * .23) * .06;
  var par = 1 - a * .85;
  camera.fov = 24 + k * 28;
  var dist = fitDist(24);
  var tv12 = Math.tan(12 * Math.PI / 180), dDoor = Math.max(DH / (.62 * 2 * tv12), (wL * 2 * (camera.aspect < 1 ? 1.4 : 2.3)) / (2 * tv12 * camera.aspect));
  var dd = lerp(dist * (1 + (1 - intro) * .3), dDoor, a);
  dd = lerp(dd, -.06, k);
  var yaw = (-.16 + idle + ptrS.x * .22) * par - (1 - intro) * .6;
  var pitch = (.07 + ptrS.y * -.045) * par + a * .012 - (1 - intro) * .04;
  vDir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  vT.set(0, -.04, 0);
  vDoor.set(X(mid), (dyt + dyb) * .5 + .015, 0); store.localToWorld(vDoor);
  vT.lerp(vDoor, a);
  vCam.copy(vT).addScaledVector(vDir, dd);
  camera.position.copy(vCam);
  camera.lookAt(vTmp.copy(vCam).sub(vDir));
  var offX = (W / 2 - ph.x) * (1 - a), offY = (H / 2 - ph.y) * (1 - a);
  camera.setViewOffset(W, H, offX, offY, W, H);
  camera.updateProjectionMatrix();
  world.position.y = (REDUCE ? 0 : Math.sin(clock * .9) * .016 * (1 - a)) - (1 - intro) * .32;
  world.scale.setScalar(.94 + .06 * intro);

  } else {
    camera.clearViewOffset();
    if (heroMode){ IN.heroCamera(camera, heroP, W, H); }
    else {
      IN.camAt(pS, camera.aspect, camOut);
      camera.fov = camOut.fov; camera.position.copy(camOut.pos); camera.up.set(0, 1, 0); camera.lookAt(camOut.look); camera.updateProjectionMatrix();
    }
    camSpeed = damp(camSpeed, Math.min(3, prevCam.distanceTo(camera.position) / Math.max(dt, .001)), 4, dt); prevCam.copy(camera.position);
    var N0 = (window.__CN_IMGS__ || []).length;
    IN.drawFrame(heroMode ? clamp((heroP - .10) / .80, 0, 1) * (N0 - 1) : 0);
    IN.update({ clock: clock, dt: dt, camera: camera, scene: scene, speed: camSpeed, steam: heroMode ? 0 : smooth(seg(pS, [.78, .86])) * (1 - smooth(seg(pS, [.9, .95]))) });
  }
  var nroom = !inMode ? "store" : heroMode || pS >= TL.film[0] ? "film" : pS >= TL.dining[0] ? "dining" : "cold";
  if (nroom !== room){ room = nroom; emit("room", { room: room, progress: pS }); }

  var st8 = { p: pS, approach: a, open: doorOpen, enter: k, flood: flood, veil: veil, dt: dt, clock: clock, intro: intro };
  API.progress = pS; API.frameState = st8;
  emit("frame", st8);
  renderer.render(scene, camera);

  /* ---------- the page around the scene ---------- */
  ui.side.forEach(function(el){ css(el, "opacity", (1 - fadeUI).toFixed(3)); css(el, "transform", "translate3d(0," + (-fadeUI * 24).toFixed(1) + "px,0)"); });
  css(ui.head, "opacity", (1 - smooth(seg(pS, [.006, .075]))).toFixed(3));
  css(ui.head, "transform", "translate3d(0," + (-fadeUI * 60).toFixed(1) + "px,0) scale(" + (1 + fadeUI * .08).toFixed(4) + ")");
  css(ui.head, "filter", fadeUI > .01 ? "blur(" + (fadeUI * 10).toFixed(1) + "px)" : "none");
  css(ui.foot, "opacity", (1 - fadeUI).toFixed(3));
  css(ui.foot, "transform", "translate3d(0," + (fadeUI * 36).toFixed(1) + "px,0)");
  vTmp.set(X(mid), (dyt + dyb) * .5, -.12); store.localToWorld(vTmp); vTmp.project(camera);
  css(lightEl, "--gx", ((vTmp.x * .5 + .5) * 100).toFixed(2) + "%"); css(lightEl, "--gy", ((-vTmp.y * .5 + .5) * 100).toFixed(2) + "%");
  css(lightEl, "--gr", (16 + k * 120).toFixed(1) + "%");
  css(lightEl, "opacity", (Math.min(1, doorOpen * .22 * interiorOn + k * .55 + flood * .7) * (1 - rev)).toFixed(3));
  css(lightEl, "--solid", flood.toFixed(3));
  css(vigEl, "opacity", (inMode ? .3 * rev : a * .8 * (1 - flood)).toFixed(3));
  css(veilEl, "opacity", veil.toFixed(3));
  css(welEl, "opacity", wel.toFixed(3));
  css(welEl, "transform", "translate3d(-50%,-50%,0) scale(" + (.96 + wel * .04 + veil * .03).toFixed(4) + ")");
  var chOn = smooth(seg(pS, [.012, .04])) * (1 - smooth(seg(pS, [.3, .33]))) + smooth(seg(pS, [.46, .49])) * (1 - smooth(seg(pS, [.93, .97])));
  css(chEl, "opacity", chOn.toFixed(3));
  var step = pS < TL.open[0] ? 0 : pS < TL.enter[0] + .02 ? 1 : pS < .45 ? 2 : pS < TL.dining[0] ? 3 : 4;
  chItems.forEach(function(li, i){ li.classList.toggle("on", i === step); li.classList.toggle("done", i < step); });
  stage.classList.toggle("dr-dark", a > .45 && flood < .4 && !inMode);
  chaps.forEach(function(c){ var o = smooth(seg(pS, [c.a, c.a + .025])) * (1 - smooth(seg(pS, [c.b - .025, c.b]))); css(c.el, "opacity", o.toFixed(3)); css(c.el, "transform", "translate3d(0," + ((1 - o) * 30).toFixed(1) + "px,0)"); css(c.el, "filter", o < .99 ? "blur(" + ((1 - o) * 8).toFixed(1) + "px)" : "none"); });
  if (cueBar) css(cueBar, "transform", "scaleX(" + clamp(pS / .117, 0, 1).toFixed(3) + ")");
}
begin = function(){
  if (started) return; started = true;
  resize();
  stage.classList.add("dr-ready"); stage.setAttribute("data-scene-ready", "true");
  if (IN){ window.__cn3d = function(p){ heroP = p; }; root.classList.add("cn3d"); }
  emit("ready", {});
  if (!running){ running = true; requestAnimationFrame(frame); }
};
if (pending <= 0) begin();
var io = new IntersectionObserver(function(es){ es.forEach(function(e){ visible = e.isIntersecting; }); }, { threshold: 0 });
io.observe(stage);
if (heroStage) new IntersectionObserver(function(es){ es.forEach(function(e){ heroVis = e.isIntersecting; }); }, { threshold: 0 }).observe(heroStage);
document.addEventListener("visibilitychange", function(){ visible = !document.hidden; });
})();
