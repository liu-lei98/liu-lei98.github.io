/* ==========================================================================
   Lei Liu — Interactive 3D Pop-Up Book Homepage (Three.js r147)
   Painted map pages · die-cut papercraft · 5 spreads, one per site section
   ========================================================================== */
(function () {
  "use strict";

  var stageEl = document.getElementById("book-stage");
  var canvasHost = document.getElementById("book-3d-canvas");
  if (!stageEl || !canvasHost) return;

  var kickerEl = document.getElementById("book-chapter-kicker");
  var titleEl = document.getElementById("book-chapter-title");
  var subEl = document.getElementById("book-chapter-sub");
  var hintEl = document.getElementById("book-chapter-hint");
  var captionKickerEl = document.getElementById("book-caption-kicker");
  var captionTextEl = document.getElementById("book-caption-text");
  var readBtn = document.getElementById("book-read-btn");
  var readLabelEl = document.getElementById("book-read-label");
  var pagerDescEl = document.getElementById("book-pager-desc");
  var pagerNumEl = document.getElementById("book-pager-num");
  var prevBtn = document.getElementById("book-prev-btn");
  var nextBtn = document.getElementById("book-next-btn");
  var sliderEl = document.getElementById("book-page-slider");
  var resetBtn = document.getElementById("book-reset-btn");
  var resetLabelEl = document.getElementById("book-reset-label");
  var soundBtn = document.getElementById("book-sound-btn");
  var soundIcoOn = document.getElementById("book-sound-ico-on");
  var soundIcoOff = document.getElementById("book-sound-ico-off");
  var tocBtn = document.getElementById("book-toc-btn");
  var tocLabelEl = document.getElementById("book-toc-label");
  var tocPopover = document.getElementById("book-toc-popover");
  var tocCloseBtn = document.getElementById("book-toc-close");
  var tocHeadingEl = document.getElementById("book-toc-heading");
  var langBtn = document.getElementById("book-lang-btn");
  var brandBtn = document.getElementById("book-brand-btn");
  var readerBackdrop = document.getElementById("book-reader-backdrop");
  var readerKickerEl = document.getElementById("book-reader-kicker");
  var readerTitleEl = document.getElementById("book-reader-title");
  var readerSubEl = document.getElementById("book-reader-sub");
  var readerCloseBtn = document.getElementById("book-reader-close");
  var folioPrevBtn = document.getElementById("book-folio-prev");
  var folioPrevLabel = document.getElementById("book-folio-prev-label");
  var folioNextBtn = document.getElementById("book-folio-next");
  var folioNextLabel = document.getElementById("book-folio-next-label");
  var folioNumEl = document.getElementById("book-folio-num");
  var pinEl = document.getElementById("book-landmark-pin");
  var pinTextEl = document.getElementById("book-landmark-text");

  var CHAPTERS = [
    {
      id: "home",
      hash: "#world-start",
      num: "01",
      zh: {
        kicker: "01 / 05",
        title: "Home",
        sub: "",
        hint: "翻页，或点书上的物件。",
        captionKicker: "HOME",
        caption: "我是刘磊，主要做光谱重建和深度展开。",
        toc: "Home",
        readerKicker: "HOME",
        pin: "Home"
      },
      en: {
        kicker: "01 / 05",
        title: "Home",
        sub: "",
        hint: "Turn the page, or tap an object.",
        captionKicker: "HOME",
        caption: "I’m Lei Liu. I work on spectral reconstruction and deep unfolding.",
        toc: "Home",
        readerKicker: "HOME",
        pin: "Home"
      }
    },
    {
      id: "about",
      hash: "#world-profile",
      num: "02",
      zh: {
        kicker: "02 / 05",
        title: "About Me",
        sub: "",
        hint: "点一下小屋。",
        captionKicker: "ABOUT ME",
        caption: "常用 Python、PyTorch、MATLAB 和 LaTeX。",
        toc: "About Me",
        readerKicker: "ABOUT ME",
        pin: "About Me"
      },
      en: {
        kicker: "02 / 05",
        title: "About Me",
        sub: "",
        hint: "Tap the cottage.",
        captionKicker: "ABOUT ME",
        caption: "I use Python, PyTorch, MATLAB, and LaTeX.",
        toc: "About Me",
        readerKicker: "ABOUT ME",
        pin: "About Me"
      }
    },
    {
      id: "research",
      hash: "#world-papers",
      num: "03",
      zh: {
        kicker: "03 / 05",
        title: "Research",
        sub: "",
        hint: "点一下立方体。",
        captionKicker: "RESEARCH",
        caption: "这里列出近期论文，可以打开原文或复制 BibTeX。",
        toc: "Research",
        readerKicker: "RESEARCH",
        pin: "Research"
      },
      en: {
        kicker: "03 / 05",
        title: "Research",
        sub: "",
        hint: "Tap the cube.",
        captionKicker: "RESEARCH",
        caption: "Recent papers. Open the PDF or copy the BibTeX.",
        toc: "Research",
        readerKicker: "RESEARCH",
        pin: "Research"
      }
    },
    {
      id: "gallery",
      hash: "#world-quests",
      num: "04",
      zh: {
        kicker: "04 / 05",
        title: "Notes",
        sub: "",
        hint: "点一下照片。",
        captionKicker: "NOTES",
        caption: "平时拍的照片和短记。",
        toc: "Notes",
        readerKicker: "NOTES",
        pin: "Notes"
      },
      en: {
        kicker: "04 / 05",
        title: "Notes",
        sub: "",
        hint: "Tap a photo.",
        captionKicker: "NOTES",
        caption: "Photos and short notes.",
        toc: "Notes",
        readerKicker: "NOTES",
        pin: "Notes"
      }
    },
    {
      id: "contact",
      hash: "#world-contact",
      num: "05",
      zh: {
        kicker: "05 / 05",
        title: "Contact",
        sub: "",
        hint: "点一下邮筒。",
        captionKicker: "CONTACT",
        caption: "合作或提问请发邮件：liu_lei_98@163.com",
        toc: "Contact",
        readerKicker: "CONTACT",
        pin: "Contact"
      },
      en: {
        kicker: "05 / 05",
        title: "Contact",
        sub: "",
        hint: "Tap the postbox.",
        captionKicker: "CONTACT",
        caption: "For collaboration or questions: liu_lei_98@163.com",
        toc: "Contact",
        readerKicker: "CONTACT",
        pin: "Contact"
      }
    }
  ];

  function getLang() {
    try { return localStorage.getItem("lei_lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; }
  }

  // ---------- Paper Rustle & Chime WebAudio ----------
  var soundOn = true;
  var audioCtx = null;
  function getAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function playPaperTurn() {
    var ctx = getAudio();
    if (!ctx) return;
    try {
      var dur = 0.32;
      var len = Math.floor(ctx.sampleRate * dur);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * (0.5 + 0.5 * Math.pow(Math.sin(i * 0.004), 2));
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1500, ctx.currentTime);
      filter.Q.value = 0.9;
      var gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }

  function playSoftChime() {
    var ctx = getAudio();
    if (!ctx) return;
    try {
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(883, now);
      osc.frequency.exponentialRampToValueAtTime(855, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch (e) {}
  }

  // ---------- State & UI Sync ----------
  var pagePos = 0;       // continuous current position [0..4]
  var targetPos = 0;     // continuous target position [0..4]
  var activeChapter = 0; // nearest integer chapter
  var isScrubbing = false;
  var readerOpen = false;
  var turnTween = null;

  function syncFolioCopy(l) {
    var attr = l === "en" ? "data-book-en" : "data-book-zh";
    var nodes = document.querySelectorAll("[" + attr + "]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute("data-copied") === "1") continue;
      var v = nodes[i].getAttribute(attr);
      if (v != null) nodes[i].textContent = v;
    }
  }

  function updateUI(chIdx) {
    activeChapter = Math.max(0, Math.min(CHAPTERS.length - 1, chIdx));
    var ch = CHAPTERS[activeChapter];
    var l = getLang();
    var copy = ch[l];

    if (kickerEl) kickerEl.textContent = copy.kicker;
    if (titleEl) titleEl.textContent = copy.title;
    if (subEl) subEl.textContent = copy.sub;
    if (hintEl) hintEl.textContent = copy.hint;
    if (captionKickerEl) captionKickerEl.textContent = copy.captionKicker;
    if (captionTextEl) captionTextEl.textContent = copy.caption;
    if (pinTextEl) pinTextEl.textContent = copy.pin;
    if (pagerNumEl) pagerNumEl.textContent = ch.num + " / 05";
    if (prevBtn) prevBtn.disabled = activeChapter === 0;
    if (nextBtn) nextBtn.disabled = activeChapter === CHAPTERS.length - 1;

    if (readLabelEl) readLabelEl.textContent = l === "en" ? "Read this page" : "阅读本页";
    if (resetLabelEl) resetLabelEl.textContent = l === "en" ? "Reset view" : "重置视角";
    if (tocLabelEl) tocLabelEl.textContent = l === "en" ? "Contents" : "目录";
    if (tocHeadingEl) tocHeadingEl.textContent = l === "en" ? "CONTENTS" : "目录 · CONTENTS";
    if (pagerDescEl) pagerDescEl.textContent = l === "en" ? "PAPER TURNS · TABLE ROTATES" : "滑动翻页 · 拖拽桌面转动";
    if (langBtn) langBtn.textContent = l === "en" ? "中文" : "EN";

    var tocBtns = document.querySelectorAll("[data-book-page]");
    for (var i = 0; i < tocBtns.length; i++) {
      var idx = parseInt(tocBtns[i].getAttribute("data-book-page"), 10);
      tocBtns[i].classList.toggle("is-active", idx === activeChapter);
      var sp = tocBtns[i].querySelector("[data-toc-label]");
      if (sp && CHAPTERS[idx]) sp.textContent = CHAPTERS[idx][l].toc;
    }

    syncFolioCopy(l);
    if (readerOpen) syncReaderPanel(activeChapter);
  }

  function syncReaderPanel(chIdx) {
    var ch = CHAPTERS[chIdx];
    if (!ch || !readerBackdrop) return;
    var l = getLang();
    readerBackdrop.setAttribute("data-mode", ch.id);
    var artifacts = readerBackdrop.querySelectorAll(".book-artifact");
    for (var i = 0; i < artifacts.length; i++) {
      artifacts[i].hidden = artifacts[i].getAttribute("data-artifact") !== ch.id;
    }
    if (readerKickerEl) readerKickerEl.textContent = ch[l].readerKicker;
    if (readerTitleEl) readerTitleEl.textContent = ch[l].title;
  }

  function openReader() {
    readerOpen = true;
    syncReaderPanel(activeChapter);
    if (readerBackdrop) {
      readerBackdrop.classList.add("is-open");
      readerBackdrop.setAttribute("aria-hidden", "false");
    }
    stageEl.classList.add("is-reading");
    closeToc();
    playSoftChime();
  }

  function closeReader() {
    readerOpen = false;
    if (readerBackdrop) {
      readerBackdrop.classList.remove("is-open");
      readerBackdrop.setAttribute("aria-hidden", "true");
    }
    stageEl.classList.remove("is-reading");
  }

  function closeToc() {
    if (tocPopover) tocPopover.hidden = true;
    if (tocBtn) tocBtn.setAttribute("aria-expanded", "false");
  }

  function goToPage(idx, playSound) {
    var clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    if (playSound !== false && Math.abs(clamped - targetPos) > 0.05) {
      playPaperTurn();
    }
    if (clamped !== targetPos || pagePos !== clamped) {
      turnTween = { from: pagePos, to: clamped, start: performance.now(), dur: Math.max(380, Math.min(2600, Math.abs(clamped - pagePos) * 1150)) };
    }
    targetPos = clamped;
    updateUI(clamped);
    if (sliderEl && !isScrubbing) sliderEl.value = String(clamped);
    if (window.history && window.history.replaceState) {
      try { window.history.replaceState(null, "", CHAPTERS[clamped].hash); } catch (e) {}
    }
  }

  // Fallback if Three.js failed to load
  if (typeof window.THREE === "undefined") {
    updateUI(0);
    openReader(0);
    return;
  }
  var THREE = window.THREE;

  // Hex colours are authored in sRGB; without this r147 renders everything washed out.
  if (THREE.ColorManagement && "legacyMode" in THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;

  function srgb(tex) {
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // ---------- Renderer, Camera, Light ----------
  var scene = new THREE.Scene();

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.75 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  else if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.domElement.style.touchAction = "none";
  canvasHost.appendChild(renderer.domElement);
  var maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1;

  var camera = new THREE.PerspectiveCamera(26, window.innerWidth / window.innerHeight, 0.5, 200);
  var camRig = { dist: 30, elev: 0.62, lookY: 1.1 };
  function frameCamera() {
    var w = window.innerWidth;
    var h = Math.max(1, window.innerHeight);
    var aspect = w / h;
    camera.aspect = aspect;
    var vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
    var hHalf = Math.atan(Math.tan(vHalf) * aspect);
    var portrait = aspect < 0.9;
    var halfW = portrait ? 7.8 : 8.3;
    var distW = halfW / Math.tan(hHalf);
    var distH = (portrait ? 7.4 : 6.3) / Math.tan(vHalf);
    camRig.dist = Math.min(portrait ? 68 : 40, Math.max(distW, distH));
    camRig.elev = portrait ? 0.72 : 0.6;
    camRig.lookY = portrait ? 0.45 : 1.15;
    camera.updateProjectionMatrix();
  }
  frameCamera();

  var hemiLight = new THREE.HemisphereLight(0xfff6e6, 0x7a8294, 0.5);
  scene.add(hemiLight);

  var keyLight = new THREE.DirectionalLight(0xffecd2, 0.72);
  keyLight.position.set(-6, 12, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 50;
  keyLight.shadow.camera.left = -11;
  keyLight.shadow.camera.right = 11;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -9;
  keyLight.shadow.bias = -0.0006;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 4;
  scene.add(keyLight);

  var fillLight = new THREE.DirectionalLight(0xfff4e4, 0.42);
  fillLight.position.set(3, 3, 14);
  scene.add(fillLight);

  var rimLight = new THREE.DirectionalLight(0x9fbbe0, 0.28);
  rimLight.position.set(9, 7, -10);
  scene.add(rimLight);

  var shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.34 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = -0.46;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  var bookRoot = new THREE.Group();
  scene.add(bookRoot);

  // ---------- Papercraft Kit ----------
  var C = {
    cream: "#f5dfac", edge: "#fff3d6", ink: "#594936", wood: "#a16d43", honey: "#daa656",
    red: "#c65138", deep: "#793c32", leaf: "#548461", pine: "#315e53", mint: "#9cb189",
    teal: "#477b78", ochre: "#e7b959", stone: "#c4a47e", blue: "#647e87", navy: "#2f4c72"
  };

  var grainTex = (function () {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d");
    var img = g.createImageData(128, 128);
    var r = rng(177);
    for (var i = 0; i < img.data.length; i += 4) {
      var n = Math.floor(r() * 255);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = n;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  })();

  function addGrain(material) {
    material.onBeforeCompile = function (shader) {
      shader.uniforms.paperGrain = { value: grainTex };
      shader.vertexShader = "varying vec3 vCutPos;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvCutPos = position;"
      );
      shader.fragmentShader = "varying vec3 vCutPos;\nuniform sampler2D paperGrain;\n" + shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb *= 0.89 + 0.22 * texture2D(paperGrain, vCutPos.xy * 0.82 + vCutPos.z * vec2(0.32, 0.64)).r;"
      );
    };
    material.customProgramCacheKey = function () { return "paper-grain"; };
    return material;
  }

  var matCache = {};
  function mat(col) {
    if (typeof col !== "string") return col;
    if (!matCache[col]) {
      matCache[col] = addGrain(new THREE.MeshStandardMaterial({
        color: col, roughness: 1, metalness: 0, flatShading: true, side: THREE.DoubleSide
      }));
    }
    return matCache[col];
  }

  function glow(col, intensity) {
    return new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: intensity || 0.8, roughness: 0.8, flatShading: true });
  }

  function mesh(g, geo, col, x, y, z) {
    var m = new THREE.Mesh(geo, mat(col));
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function box(g, x, y, z, w, h, d, col) { return mesh(g, new THREE.BoxGeometry(w, h, d), col, x, y, z); }
  function tube(g, x, y, z, top, bot, h, col, sides) { return mesh(g, new THREE.CylinderGeometry(top, bot, h, sides || 10), col, x, y, z); }
  function ball(g, x, y, z, r, col, k) { return mesh(g, new THREE.IcosahedronGeometry(r, k || 0), col, x, y, z); }

  var UP = new THREE.Vector3(0, 1, 0);
  function beam(g, a, b, rad, col, sides) {
    var v = new THREE.Vector3(a[0], a[1], a[2]);
    var d = new THREE.Vector3(b[0], b[1], b[2]).sub(v);
    var len = d.length();
    var p = v.addScaledVector(d, 0.5);
    var m = tube(g, p.x, p.y, p.z, rad, rad, len, col, sides || 6);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  function shapeOf(points) {
    var s = new THREE.Shape();
    for (var i = 0; i < points.length; i++) {
      if (i) s.lineTo(points[i][0], points[i][1]);
      else s.moveTo(points[i][0], points[i][1]);
    }
    s.closePath();
    return s;
  }
  function poly(g, points, thick, col, x, y, z) {
    return mesh(g, new THREE.ExtrudeGeometry(shapeOf(points), { depth: thick, bevelEnabled: false }), col, x, y, z);
  }
  // Die-cut piece: painted face over a slightly larger cream backing, like a hand-cut card.
  function cut(g, points, thick, col, x, y, z, pad) {
    pad = pad || 0.05;
    var cx = 0, cy = 0;
    for (var i = 0; i < points.length; i++) { cx += points[i][0]; cy += points[i][1]; }
    cx /= points.length; cy /= points.length;
    var grown = points.map(function (p) {
      var dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1;
      return [p[0] + dx / l * pad, p[1] + dy / l * pad];
    });
    poly(g, grown, thick, C.edge, x, y, (z || 0) - 0.02);
    return poly(g, points, thick, col, x, y, z);
  }
  function tri(g, a, b, c, col) {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(a.concat(b, c), 3));
    geo.computeVertexNormals();
    return mesh(g, geo, col);
  }
  function quad(g, a, b, c, d, col) { tri(g, a, b, c, col); tri(g, c, d, a, col); }

  function grp(parent, x, z, ry, s, y) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (ry) g.rotation.y = ry;
    if (s) g.scale.setScalar(s);
    parent.add(g);
    return g;
  }

  function foldTab(g, w) {
    w = w || 0.6;
    quad(g, [-w / 2, 0.015, 0.015], [w / 2, 0.015, 0.015], [w / 2 + 0.05, 0.015, 0.2], [-w / 2 + 0.08, 0.015, 0.2], "#d0b685");
    for (var i = 0; i < 4; i++) box(g, -w * 0.35 + i * w * 0.2, 0.023, 0.045, w * 0.095, 0.011, 0.011, "#957d59");
  }
  function creaseProp(g, h, w) {
    quad(g, [-w * 0.42, 0.015, -0.04], [-w * 0.42, h * 0.56, -0.04], [-w * 0.42, h * 0.28, -h * 0.22], [-w * 0.42, 0.015, -h * 0.3], "#c9aa7d");
    foldTab(g, w * 0.65);
  }

  function pine(g, h, col, col2) {
    col = col || "#3a6b5c";
    var w = h * 0.32;
    foldTab(g, w * 0.62);
    poly(g, [[-0.09, 0], [0.1, 0], [0.065, h * 0.44], [-0.065, h * 0.43]], 0.075, C.wood);
    var o = [[-w, 0.16 * h], [-w * 0.55, 0.35 * h], [-w * 0.91, 0.32 * h], [-w * 0.40, 0.53 * h], [-w * 0.68, 0.51 * h], [-w * 0.22, 0.72 * h], [-w * 0.43, 0.69 * h], [0, h],
      [w * 0.44, 0.68 * h], [w * 0.25, 0.70 * h], [w * 0.68, 0.49 * h], [w * 0.42, 0.51 * h], [w * 0.88, 0.32 * h], [w * 0.53, 0.34 * h], [w, 0.16 * h]];
    poly(g, o, 0.07, C.edge, 0, 0.013, -0.044);
    var left = o.slice(0, 8), right = o.slice(7), ridgePt = [0, 0.15 * h, 0.12];
    for (var i = 0; i < left.length - 1; i++) tri(g, [left[i][0], left[i][1], 0.04], [left[i + 1][0], left[i + 1][1], 0.04], ridgePt, col);
    for (var j = 0; j < right.length - 1; j++) tri(g, [right[j][0], right[j][1], 0.04], [right[j + 1][0], right[j + 1][1], 0.04], ridgePt, col2 || "#4b7a62");
    creaseProp(g, h, w * 0.4);
  }

  function bloomTree(g, h, col) {
    col = col || "#bbb36f";
    g.scale.multiplyScalar(h / 2.5);
    beam(g, [0, 0, 0], [0, 1.72, 0], 0.105, C.wood, 5);
    for (var i = 0; i < 3; i++) beam(g, [0, 0.68, 0], [(i - 1) * 0.39, 1.47, 0], 0.055, C.wood, 5);
    [[-0.36, 1.68, 0.02, 0.57], [0.24, 1.77, -0.13, 0.66], [0, 2.10, 0.07, 0.58]].forEach(function (b) {
      var m = ball(g, b[0], b[1], b[2], b[3], col, 0);
      m.scale.z = 0.42;
      m.rotation.z = b[0];
    });
    foldTab(g, 0.53);
  }

  function ridge(g, w, h, col) {
    var xs = [-0.5, -0.36, -0.27, -0.11, 0.04, 0.16, 0.30, 0.40, 0.5];
    var ys = [0.15, 0.52, 0.42, 1, 0.42, 0.6, 0.34, 0.62, 0.18];
    var q = xs.map(function (v, i) { return [v * w, ys[i] * h]; });
    poly(g, [[-w * 0.5, 0]].concat(q, [[w * 0.5, 0]]), 0.055, col, 0, 0, -0.03);
    for (var i = 1; i < q.length - 1; i++) {
      if (ys[i] > ys[i - 1] && ys[i] > ys[i + 1]) {
        var x = q[i][0], y = q[i][1];
        poly(g, [[x, y], [q[i + 1][0], q[i + 1][1]], [x + w * 0.04, 0.1 * h], [x + w * 0.016, 0.38 * h]], 0.002, "#829988", 0, 0, 0.027);
        poly(g, [[x, y], [x + w * 0.037, y - h * 0.12], [x + w * 0.026, y - h * 0.10], [x + w * 0.012, y - h * 0.15], [x - w * 0.013, y - h * 0.1], [x - w * 0.036, y - h * 0.12]], 0.003, C.cream, 0, 0, 0.031);
      }
    }
    creaseProp(g, h, 0.8);
  }

  function grass(g, h, col) {
    h = h || 0.5;
    for (var i = 0; i < 5; i++) {
      var x = (i - 2) * 0.078;
      poly(g, [[x - 0.045, 0], [x + (i - 2) * 0.09, h * (0.65 + (i % 3) * 0.15)], [x + 0.065, 0.06]], 0.02, col || C.leaf);
    }
    foldTab(g, 0.27);
  }

  function daisies(g, h) {
    h = h || 0.48;
    grass(g, h * 0.65);
    for (var i = 0; i < 3; i++) {
      var x = (i - 1) * 0.125, y = h * (0.78 + 0.26 * (i % 2));
      beam(g, [x * 0.5, 0, 0], [x, y, 0], 0.012, "#67825a", 4);
      for (var j = 0; j < 5; j++) {
        var a = j * 1.257;
        var p = ball(g, x + 0.06 * Math.cos(a), y + 0.06 * Math.sin(a), 0.022, 0.047, C.edge);
        p.scale.z = 0.45;
      }
      ball(g, x, y, 0.053, 0.038, C.ochre);
    }
  }

  // Sky pieces stand above the book; their shadows would land on the desk behind it.
  function noShadow(g) {
    g.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
    return g;
  }

  function cloud(g, h) {
    beam(g, [0, 0, -0.05], [0, h - 0.14, -0.05], 0.026, "#c0b697", 4);
    cut(g, [[-0.62, 0], [-0.57, 0.13], [-0.40, 0.17], [-0.31, 0.33], [-0.12, 0.37], [0.02, 0.54], [0.24, 0.54], [0.39, 0.39], [0.40, 0.27], [0.59, 0.22], [0.73, 0.06], [0.67, 0]], 0.065, "#f7e9c9", 0, h, 0, 0.04);
    noShadow(g);
  }

  function sun(g, h, col) {
    var disc = tube(g, 0, h, 0, 0.55, 0.55, 0.065, glow(col || "#f2c766", 0.12), 32);
    disc.rotation.x = Math.PI / 2;
    beam(g, [0, 0, -0.036], [0, h - 0.5, -0.036], 0.034, "#c3b791", 4);
    for (var i = 0; i < 14; i++) {
      var a = i * Math.PI * 2 / 14;
      var ray = box(g, Math.cos(a) * 0.73, h + Math.sin(a) * 0.73, 0, 0.15, 0.028, 0.033, "#e8bb67");
      ray.rotation.z = a;
    }
    noShadow(g);
    return disc;
  }

  function moon(g, h) {
    beam(g, [0, 0, -0.035], [0, h - 0.6, -0.035], 0.025, "#a5a69b", 4);
    // Crescent = outer disc minus an offset disc.
    var R = 0.62, ix = 0.3, iy = 0.14, ir = 0.52, outline = [], s, a, px, py;
    var away = Math.atan2(iy, ix) + Math.PI;
    for (s = -Math.PI; s <= Math.PI; s += Math.PI / 40) {
      a = away + s;
      px = Math.cos(a) * R; py = Math.sin(a) * R;
      if (Math.hypot(px - ix, py - iy) > ir) outline.push([px, h + py]);
    }
    var toward = Math.atan2(-iy, -ix);
    for (s = Math.PI; s >= -Math.PI; s -= Math.PI / 40) {
      a = toward + s;
      px = ix + Math.cos(a) * ir; py = iy + Math.sin(a) * ir;
      if (Math.hypot(px, py) < R) outline.push([px, h + py]);
    }
    var m = poly(g, outline, 0.06, glow("#f3dba0", 0.3));
    noShadow(g);
    return m;
  }

  function star(g, h, r) {
    r = r || 0.16;
    beam(g, [0, 0, -0.03], [0, h, -0.03], 0.012, "#a5a69b", 3);
    var pts = [];
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 + Math.PI / 2;
      var rr = i % 2 ? r * 0.38 : r;
      pts.push([Math.cos(a) * rr, h + Math.sin(a) * rr]);
    }
    var m = poly(g, pts, 0.03, glow("#f6d77c", 0.55));
    noShadow(g);
    return m;
  }

  function flag(g, x, y, z, len, col) {
    beam(g, [x, y, z], [x, y + 0.68, z], 0.023, C.wood, 5);
    poly(g, [[0, 0], [len * 0.45, 0.06], [len, 0.01], [len * 0.77, -0.10], [len, -0.20], [len * 0.46, -0.16], [0, -0.21]], 0.025, col || C.red, x, y + 0.62, z);
    ball(g, x, y + 0.71, z, 0.045, C.ochre);
  }

  function roof(g, x, y, z, w, h, d, c, c2) {
    c = c || C.red;
    var a = [x - w / 2, y, z + d / 2], b = [x, y + h, z + d / 2], c1 = [x + w / 2, y, z + d / 2];
    var A = [x - w / 2, y, z - d / 2], B = [x, y + h, z - d / 2], D = [x + w / 2, y, z - d / 2];
    poly(g, [[-w / 2, 0], [0, h], [w / 2, 0]], d, C.wood, x, y, z - d / 2);
    function up(v) { return [v[0], v[1] + 0.018, v[2]]; }
    quad(g, up(a), up(b), up(B), up(A), c);
    quad(g, up(b), up(c1), up(D), up(B), c2 || C.deep);
    [-1, 1].forEach(function (side) {
      beam(g, [x + side * w / 2, y, z + d / 2 + 0.025], [x, y + h, z + d / 2 + 0.025], 0.047, C.cream, 4);
      beam(g, [x + side * w / 2, y, z - d / 2], [x + side * w / 2, y, z + d / 2], 0.04, C.wood);
    });
    for (var i = 1; i < 5; i++) {
      var u = i / 5, px = w * 0.5 * u, py = y + h * (1 - u) + 0.022;
      beam(g, [x - px, py, z - d / 2], [x - px, py, z + d / 2], 0.016, "#dc8757", 4);
      beam(g, [x + px, py, z - d / 2], [x + px, py, z + d / 2], 0.014, "#a4553b", 4);
    }
    beam(g, B, b, 0.048, "#ebaa65", 6);
  }

  function lantern(g, x, y, z, s, withLight) {
    var p = grp(g, x, z, 0, s || 0.95, y);
    var lamp = tube(p, 0, 0.21, 0, 0.12, 0.14, 0.30, glow("#f6bf53", 0.9), 6);
    tube(p, 0, 0.41, 0, 0.04, 0.18, 0.13, C.wood, 6);
    tube(p, 0, 0.035, 0, 0.14, 0.095, 0.07, C.wood, 6);
    for (var j = 0; j < 4; j++) {
      var a = j * Math.PI / 2;
      beam(p, [Math.cos(a) * 0.122, 0.06, Math.sin(a) * 0.122], [Math.cos(a) * 0.112, 0.37, Math.sin(a) * 0.112], 0.012, C.wood, 4);
    }
    if (withLight) {
      var light = new THREE.PointLight(0xffb55a, 0.7, 4.5, 1.8);
      light.position.set(0, 0.2, 0.3);
      p.add(light);
      animatedProps.push({ mesh: lamp, light: light, kind: "pulse", base: 0.7 });
    }
    return p;
  }

  function house(g, roofCol, roofCol2, wall) {
    box(g, 0, 0.42, 0, 1.12, 0.84, 0.74, wall || "#e7c58b");
    roof(g, 0, 0.84, 0, 1.33, 0.54, 0.98, roofCol, roofCol2);
    box(g, -0.22, 0.25, 0.39, 0.24, 0.5, 0.04, C.wood);
    ball(g, -0.14, 0.26, 0.42, 0.02, C.ochre);
    box(g, 0.29, 0.49, 0.385, 0.24, 0.26, 0.03, glow("#f6c766", 0.45));
    box(g, 0.29, 0.49, 0.405, 0.27, 0.03, 0.01, C.cream);
    box(g, 0.29, 0.49, 0.405, 0.03, 0.29, 0.01, C.cream);
    tube(g, 0.34, 1.18, -0.18, 0.09, 0.11, 0.43, C.stone, 4);
    foldTab(g, 1.0);
  }

  function fence(g, n) {
    n = n || 3;
    var half = (n - 1) * 0.36;
    for (var i = 0; i < n; i++) {
      poly(g, [[-0.05, 0], [0.05, 0], [0.055, 0.60], [0, 0.70], [-0.055, 0.61]], 0.08, C.wood, -half + i * 0.72, 0, 0);
    }
    [0.26, 0.47].forEach(function (y) { box(g, 0, y, 0.095, half * 2 + 0.15, 0.08, 0.07, C.honey); });
  }

  function waves(g, w, h, col) {
    var pts = [[-w / 2, 0], [-w / 2, h * 0.30]];
    for (var i = 0; i < 3; i++) {
      var x = -w * 0.5 + i * w / 3;
      pts.push([x + w * 0.1, h * 0.7], [x + w * 0.20, h], [x + w * 0.28, h * 0.97], [x + w * 0.22, h * 0.67], [x + w * 0.26, h * 0.47], [x + w / 3, h * 0.48]);
    }
    pts.push([w / 2, 0]);
    poly(g, pts, 0.046, col || "#77a5a4");
    for (var j = 0; j < 3; j++) {
      var x2 = -w * 0.5 + j * w / 3;
      poly(g, [[x2 + w * 0.055, h * 0.50], [x2 + w * 0.20, h * 0.99], [x2 + w * 0.28, h * 0.97], [x2 + w * 0.22, h * 0.66], [x2 + w * 0.24, h * 0.56], [x2 + w * 0.20, h * 0.66], [x2 + w * 0.22, h * 0.85]], 0.014, "#e3e6cf", 0, 0, 0.049);
    }
    foldTab(g, w * 0.4);
  }

  function books(g, x, y, z, n) {
    var cols = [C.red, C.teal, C.honey, "#7d5651", "#8b9c66", C.navy];
    for (var i = 0; i < n; i++) {
      var h = 0.23 + (i * 7 % 5) * 0.04;
      box(g, x + i * 0.105, y + h * 0.5, z, 0.09, h, 0.2, cols[i % cols.length]);
      box(g, x + i * 0.105, y + 0.061, z + 0.105, 0.071, 0.02, 0.009, C.cream);
    }
  }

  function folios(g, labels) {
    var cols = [C.teal, C.red, C.honey, "#879361"];
    for (var i = 0; i < 4; i++) {
      var row = grp(g, Math.sin(i * 0.9) * 0.09, 0, 0.09 * i, 0, i * 0.22 + 0.04);
      var w = 1.02 + (i % 2) * 0.16;
      box(row, 0, 0.10, 0, w, 0.16, 0.67, "#e5cfa0");
      [0.012, 0.19].forEach(function (y) { box(row, 0, y, 0, w + 0.055, 0.035, 0.72, cols[i]); });
      box(row, -w * 0.5, 0.10, 0, 0.065, 0.20, 0.71, cols[i]);
      for (var j = 1; j < 4; j++) box(row, 0, 0.04 + j * 0.031, 0.338, w * 0.95, 0.008, 0.008, "#b6a07b");
    }
  }

  function labelTexture(word, opts) {
    opts = opts || {};
    var c = document.createElement("canvas");
    c.width = 512;
    c.height = 112;
    var g = c.getContext("2d");
    g.fillStyle = opts.color || "#4a3829";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = (opts.weight || "700") + " " + (opts.size || 52) + "px Fraunces, Georgia, 'Noto Serif SC', 'Songti SC', serif";
    g.fillText(word, 256, 58, 490);
    var t = srgb(new THREE.CanvasTexture(c));
    t.anisotropy = maxAniso;
    return t;
  }

  function sign(g, word) {
    box(g, 0, 0.53, 0, 0.135, 1.05, 0.1, C.wood);
    poly(g, [[-0.56, -0.13], [0.40, -0.13], [0.59, 0.02], [0.41, 0.18], [-0.56, 0.15]], 0.09, C.honey, 0, 0.83, 0.012);
    foldTab(g, 0.4);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.2), new THREE.MeshBasicMaterial({ map: labelTexture(word), transparent: true, depthWrite: false }));
    m.position.set(-0.05, 0.84, 0.108);
    g.add(m);
  }

  // ---------- Illustrated Standees (canvas ink, die-cut rim) ----------
  function dieCut(src, rim) {
    var w = src.width, h = src.height;
    var sil = document.createElement("canvas");
    sil.width = w; sil.height = h;
    var sg = sil.getContext("2d");
    sg.drawImage(src, 0, 0);
    sg.globalCompositeOperation = "source-in";
    var out = document.createElement("canvas");
    out.width = w; out.height = h;
    var og = out.getContext("2d");
    function ring(color, radius) {
      sg.fillStyle = color;
      sg.fillRect(0, 0, w, h);
      for (var i = 0; i < 28; i++) {
        var a = i * Math.PI * 2 / 28;
        og.drawImage(sil, Math.cos(a) * radius, Math.sin(a) * radius);
      }
    }
    ring("#bfa679", rim + 2.5);
    ring("#fff6e2", rim);
    og.drawImage(src, 0, 0);
    return out;
  }

  function standeeTexture(w, h, draw) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var g = c.getContext("2d");
    g.lineCap = "round";
    g.lineJoin = "round";
    draw(g);
    var t = srgb(new THREE.CanvasTexture(dieCut(c, 11)));
    t.anisotropy = maxAniso;
    return t;
  }

  function ell(g, x, y, rx, ry, fill, rot) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
  }
  function shape(g, pts, fill, close) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i];
      if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]);
      else g.lineTo(p[0], p[1]);
    }
    if (close !== false) g.closePath();
    g.fillStyle = fill;
    g.fill();
  }
  function limb(g, a, b, width, col) {
    g.strokeStyle = col;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
  }

  // pose: "wave" | "book" | "camera" | "letter"
  function drawLei(pose) {
    return standeeTexture(512, 640, function (g) {
      var hair = "#2a3048", skin = "#f6d1aa", coat = "#2f5182", coatDk = "#253f68", scarf = "#e2a93f";
      ell(g, 256, 168, 112, 106, hair);
      // legs + shoes
      g.fillStyle = "#27324a";
      g.fillRect(208, 470, 42, 104);
      g.fillRect(262, 470, 42, 104);
      ell(g, 226, 584, 36, 17, "#5b3b29");
      ell(g, 288, 584, 36, 17, "#5b3b29");
      // coat
      shape(g, [[178, 300], [334, 300], [366, 500], [256, 516], [146, 500]], coat);
      shape(g, [[256, 300], [334, 300], [366, 500], [256, 516]], coatDk);
      shape(g, [[226, 298], [286, 298], [256, 392]], "#f7f3ea");
      g.strokeStyle = "#1d3253"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(226, 300); g.lineTo(250, 400); g.moveTo(286, 300); g.lineTo(262, 400); g.stroke();
      ell(g, 256, 430, 7, 7, "#e7b959");
      ell(g, 256, 462, 7, 7, "#e7b959");
      // scarf
      ell(g, 256, 300, 72, 22, scarf);
      shape(g, [[276, 304], [306, 304], [314, 400], [284, 404]], "#d1952f");
      g.strokeStyle = "#f6d58b"; g.lineWidth = 4;
      for (var f = 0; f < 4; f++) { g.beginPath(); g.moveTo(287 + f * 7, 398); g.lineTo(287 + f * 7, 414); g.stroke(); }

      // arms + props
      if (pose === "wave") {
        limb(g, [190, 320], [160, 450], 44, coat);
        ell(g, 158, 462, 21, 21, skin);
        limb(g, [326, 318], [396, 214], 44, coatDk);
        ell(g, 402, 200, 23, 23, skin);
      } else if (pose === "book") {
        limb(g, [190, 322], [214, 420], 44, coat);
        limb(g, [324, 322], [300, 420], 44, coatDk);
        shape(g, [[186, 388], [256, 400], [326, 388], [326, 462], [256, 474], [186, 462]], "#c65138");
        shape(g, [[196, 392], [254, 404], [254, 462], [196, 452]], "#fbf1d8");
        shape(g, [[258, 404], [316, 392], [316, 452], [258, 462]], "#f3e4c1");
        ell(g, 196, 430, 19, 19, skin);
        ell(g, 316, 430, 19, 19, skin);
      } else if (pose === "camera") {
        limb(g, [190, 322], [218, 400], 44, coat);
        limb(g, [324, 322], [296, 400], 44, coatDk);
        g.fillStyle = "#2b3446"; g.fillRect(196, 372, 122, 74);
        g.fillStyle = "#3d4a62"; g.fillRect(208, 360, 36, 16);
        ell(g, 257, 410, 26, 26, "#111827");
        ell(g, 257, 410, 15, 15, "#5fa6c9");
        ell(g, 251, 404, 5, 5, "#e6f4ff");
        ell(g, 200, 412, 18, 18, skin);
        ell(g, 314, 412, 18, 18, skin);
      } else {
        limb(g, [190, 320], [160, 450], 44, coat);
        ell(g, 158, 462, 21, 21, skin);
        limb(g, [326, 318], [392, 236], 44, coatDk);
        g.save(); g.translate(410, 206); g.rotate(-0.22);
        g.fillStyle = "#fbf1d8"; g.fillRect(-46, -30, 92, 60);
        shape(g, [[-46, -30], [0, 6], [46, -30]], "#e8d3a2");
        ell(g, 0, 4, 9, 9, "#c65138");
        g.restore();
        ell(g, 392, 238, 22, 22, skin);
      }

      // head
      g.fillStyle = skin;
      g.fillRect(240, 262, 32, 32);
      ell(g, 166, 192, 17, 20, skin);
      ell(g, 346, 192, 17, 20, skin);
      ell(g, 256, 184, 92, 86, skin);
      shape(g, [[158, 186], [150, 70, 256, 66], [362, 70, 354, 186], [340, 150], [318, 134], [300, 152], [276, 128], [250, 150], [222, 126], [204, 152], [178, 140]], hair);
      g.strokeStyle = "#4a5579"; g.lineWidth = 6;
      g.beginPath(); g.arc(230, 104, 44, Math.PI * 1.15, Math.PI * 1.45); g.stroke();
      // glasses + eyes
      ell(g, 220, 200, 8, 10, "#1f2633");
      ell(g, 292, 200, 8, 10, "#1f2633");
      ell(g, 223, 196, 3, 3, "#ffffff");
      ell(g, 295, 196, 3, 3, "#ffffff");
      g.strokeStyle = "#1f2633"; g.lineWidth = 6;
      g.beginPath(); g.arc(220, 200, 27, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(292, 200, 27, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(247, 198); g.quadraticCurveTo(256, 190, 265, 198); g.stroke();
      ell(g, 196, 236, 15, 9, "rgba(236,128,116,0.45)");
      ell(g, 316, 236, 15, 9, "rgba(236,128,116,0.45)");
      g.strokeStyle = "#8a4b3a"; g.lineWidth = 5;
      g.beginPath(); g.arc(256, 228, 15, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    });
  }

  function drawCat() {
    return standeeTexture(512, 512, function (g) {
      var fur = "#fbf8f1", line = "#d8cfbf";
      g.strokeStyle = line; g.lineWidth = 42;
      g.beginPath(); g.moveTo(330, 446); g.quadraticCurveTo(440, 430, 410, 320); g.stroke();
      g.strokeStyle = fur; g.lineWidth = 32;
      g.beginPath(); g.moveTo(330, 446); g.quadraticCurveTo(440, 430, 410, 320); g.stroke();
      ell(g, 256, 384, 112, 100, line);
      ell(g, 256, 384, 106, 95, fur);
      ell(g, 290, 420, 60, 50, "rgba(180,165,145,0.18)");
      ell(g, 214, 470, 32, 20, fur);
      ell(g, 298, 470, 32, 20, fur);
      shape(g, [[162, 200], [172, 92], [240, 156]], line);
      shape(g, [[350, 200], [340, 92], [272, 156]], line);
      shape(g, [[168, 194], [176, 104], [232, 158]], fur);
      shape(g, [[344, 194], [336, 104], [280, 158]], fur);
      shape(g, [[182, 178], [184, 128], [216, 160]], "#f2a9b8");
      shape(g, [[330, 178], [328, 128], [296, 160]], "#f2a9b8");
      ell(g, 256, 232, 114, 94, line);
      ell(g, 256, 232, 108, 89, fur);
      ell(g, 214, 236, 13, 17, "#2d3a4a");
      ell(g, 298, 236, 13, 17, "#2d3a4a");
      ell(g, 218, 230, 4, 5, "#ffffff");
      ell(g, 302, 230, 4, 5, "#ffffff");
      shape(g, [[246, 258], [266, 258], [256, 270]], "#ef8fa3");
      g.strokeStyle = "#8a7b6c"; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(256, 270); g.quadraticCurveTo(248, 284, 238, 278); g.moveTo(256, 270); g.quadraticCurveTo(264, 284, 274, 278); g.stroke();
      g.strokeStyle = "#bdb2a2"; g.lineWidth = 2.5;
      [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(function (wk) {
        g.beginPath(); g.moveTo(256 + wk[0] * 40, 266 + wk[1] * 10); g.lineTo(256 + wk[0] * 104, 256 + wk[1] * 22); g.stroke();
      });
      ell(g, 196, 262, 14, 8, "rgba(242,150,160,0.4)");
      ell(g, 316, 262, 14, 8, "rgba(242,150,160,0.4)");
      g.strokeStyle = "#c65138"; g.lineWidth = 14;
      g.beginPath(); g.arc(256, 236, 104, 0.3 * Math.PI, 0.7 * Math.PI); g.stroke();
      ell(g, 256, 344, 13, 13, "#e7b959");
      ell(g, 256, 348, 4, 3, "#8a6020");
    });
  }

  var animatedProps = [];
  var interactiveRoots = [];
  var clickableMeshes = [];

  function makeInteractive(root, chapterIdx) {
    root.userData.chapterIdx = chapterIdx;
    root.userData.baseY = root.position.y;
    root.userData.lift = 0;
    interactiveRoots.push(root);
    root.traverse(function (o) {
      if (o.isMesh) {
        o.userData.hoverRoot = root;
        o.userData.chapterIdx = chapterIdx;
        clickableMeshes.push(o);
      }
    });
    return root;
  }

  function standee(parent, tex, x, z, height, aspect, ry) {
    var g = grp(parent, x, z, ry || 0);
    var w = height * aspect;
    var material = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
    var card = new THREE.Mesh(new THREE.PlaneGeometry(w, height), material);
    card.position.y = height / 2 - height * 0.035;
    card.castShadow = true;
    card.receiveShadow = true;
    card.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    g.add(card);
    foldTab(g, w * 0.5);
    animatedProps.push({ mesh: card, kind: "sway", phase: x * 1.7 });
    return g;
  }

  // ---------- Painted Map Pages ----------
  var PAGE_W = 6.8, PAGE_D = 8.82;

  function irregularRect(g, x0, y0, x1, y1, r) {
    var pts = [], step = 46, j = 9;
    for (var x = x0; x < x1; x += step) pts.push([x, y0 + (r() - 0.5) * j]);
    for (var y = y0; y < y1; y += step) pts.push([x1 + (r() - 0.5) * j, y]);
    for (var x2 = x1; x2 > x0; x2 -= step) pts.push([x2, y1 + (r() - 0.5) * j]);
    for (var y2 = y1; y2 > y0; y2 -= step) pts.push([x0 + (r() - 0.5) * j, y2]);
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  }

  function strokePath(g, pts, width, col, dash) {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = width;
    g.lineCap = "round";
    g.lineJoin = "round";
    if (dash) g.setLineDash(dash);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    var last = pts[pts.length - 1];
    g.lineTo(last[0], last[1]);
    g.stroke();
    g.restore();
  }

  function paintSpread(t, seed) {
    var W = 2048, H = 1280;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var g = c.getContext("2d");
    var r = rng(seed);

    g.fillStyle = "#f2e0b3";
    g.fillRect(0, 0, W, H);
    for (var i = 0; i < 14000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(140,110,60,0.07)" : "rgba(255,250,235,0.22)";
      g.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5);
    }

    // Illustration area inside each page, with a deckled edge.
    g.save();
    g.beginPath();
    irregularRect(g, 96, 92, 1024 - 64, H - 168, r);
    irregularRect(g, 1024 + 64, 92, W - 96, H - 168, r);
    g.clip();

    g.fillStyle = t.ground;
    g.fillRect(0, 0, W, H);
    for (var p = 0; p < 26; p++) {
      g.globalAlpha = 0.35 + r() * 0.3;
      ell(g, r() * W, 300 + r() * (H - 420), 80 + r() * 220, 40 + r() * 90, r() < 0.5 ? t.ground2 : t.ground3, r() * 0.6 - 0.3);
    }
    g.globalAlpha = 1;

    if (t.lake) {
      t.lake.forEach(function (lk) {
        ell(g, lk[0], lk[1], lk[2] + 14, lk[3] + 12, t.shore || "#d9c690");
        ell(g, lk[0], lk[1], lk[2], lk[3], t.water || "#86b3b4");
        g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 4;
        for (var k = 0; k < 4; k++) {
          var wx = lk[0] - lk[2] * 0.5 + r() * lk[2], wy = lk[1] - lk[3] * 0.4 + r() * lk[3] * 0.8;
          g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo(wx + 18, wy - 9, wx + 36, wy); g.stroke();
        }
      });
    }
    if (t.river) {
      var rv = [[1024, 60], [960, 330], [1090, 640], [980, 930], [1040, H]];
      strokePath(g, rv, 250, t.shore || "#d9c690");
      strokePath(g, rv, 210, t.water || "#86b3b4");
      strokePath(g, rv, 6, "rgba(255,255,255,0.5)", [26, 40]);
    }
    if (t.path) {
      t.path.forEach(function (pp) {
        strokePath(g, pp, 92, "rgba(120,90,52,0.35)");
        strokePath(g, pp, 76, t.pathCol || "#efdcae");
        strokePath(g, pp, 4, "rgba(150,118,70,0.45)", [16, 22]);
      });
    }

    // Sky band with a distant range cut into its lower edge.
    g.fillStyle = t.sky;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    var x = W, toggle = false;
    while (x > 0) {
      var y = toggle ? 150 + r() * 70 : 250 + r() * 70;
      g.lineTo(x, y);
      x -= 70 + r() * 70;
      toggle = !toggle;
    }
    g.lineTo(0, 200);
    g.closePath();
    g.fill();
    if (t.night) {
      for (var s = 0; s < 120; s++) {
        g.fillStyle = "rgba(255,240,200," + (0.4 + r() * 0.6).toFixed(2) + ")";
        var sx = r() * W, sy = 100 + r() * 130;
        g.fillRect(sx, sy, 2 + r() * 3, 2 + r() * 3);
      }
    } else {
      g.fillStyle = "rgba(255,255,255,0.28)";
      for (var cl = 0; cl < 8; cl++) ell(g, r() * W, 120 + r() * 60, 60 + r() * 60, 14 + r() * 8, "rgba(255,255,255,0.3)");
    }

    // Little ink tufts scattered on the ground.
    g.strokeStyle = t.tuft || "rgba(60,90,60,0.45)";
    g.lineWidth = 3;
    for (var tf = 0; tf < 140; tf++) {
      var tx = r() * W, ty = 330 + r() * (H - 520);
      g.beginPath();
      g.moveTo(tx - 7, ty - 9); g.lineTo(tx, ty); g.lineTo(tx + 7, ty - 11);
      g.stroke();
    }
    g.restore();

    // Printed frame, gutter shading, captions.
    g.strokeStyle = "rgba(110,86,52,0.4)";
    g.lineWidth = 3;
    g.strokeRect(56, 52, 1024 - 92, H - 104);
    g.strokeRect(1024 + 36, 52, 1024 - 92, H - 104);
    g.lineWidth = 1.5;
    g.strokeRect(68, 64, 1024 - 116, H - 128);
    g.strokeRect(1024 + 48, 64, 1024 - 116, H - 128);

    var gr = g.createLinearGradient(1024 - 160, 0, 1024 + 160, 0);
    gr.addColorStop(0, "rgba(90,64,30,0)");
    gr.addColorStop(0.5, "rgba(90,64,30,0.32)");
    gr.addColorStop(1, "rgba(90,64,30,0)");
    g.fillStyle = gr;
    g.fillRect(1024 - 160, 0, 320, H);

    g.fillStyle = "rgba(92,72,46,0.78)";
    g.font = "600 36px Georgia, 'Times New Roman', serif";
    if ("letterSpacing" in g) g.letterSpacing = "8px";
    g.textBaseline = "middle";
    g.textAlign = "left";
    g.fillText(t.region, 120, H - 112);
    g.textAlign = "right";
    g.fillText("PLATE  0" + t.plate, W - 120, H - 112);
    return c;
  }

  function pageTextures(canvas) {
    function side(offsetX, repeatX) {
      var tx = srgb(new THREE.CanvasTexture(canvas));
      tx.anisotropy = maxAniso;
      tx.repeat.set(repeatX, 1);
      tx.offset.set(offsetX, 0);
      return tx;
    }
    return { L: side(0, 0.5), R: side(0.5, 0.5), Lback: side(0.5, -0.5) };
  }

  var THEMES = [
    { region: "HOME", plate: 1, sky: "#7fa9a6", ground: "#a9b97f", ground2: "#bcc68e", ground3: "#97ad74",
      path: [[[300, 1200], [420, 900], [700, 820], [900, 760], [1150, 820], [1400, 760], [1560, 600], [1700, 520]]],
      lake: [[1720, 940, 150, 70]] },
    { region: "ABOUT ME", plate: 2, sky: "#8fb1b7", ground: "#b5b884", ground2: "#c6c393", ground3: "#a2ab76",
      path: [[[1500, 1200], [1450, 980], [1300, 860], [1150, 900], [900, 940], [620, 900], [420, 980]]] },
    { region: "RESEARCH", plate: 3, sky: "#8795ab", ground: "#c2ae84", ground2: "#cfbd94", ground3: "#b39d72",
      path: [[[200, 1000], [600, 960], [1000, 990], [1400, 960], [1850, 1000]]], pathCol: "#e8d6a8", tuft: "rgba(90,70,50,0.35)" },
    { region: "NOTES", plate: 4, sky: "#86aab0", ground: "#a7b981", ground2: "#bac58f", ground3: "#93aa73", river: true,
      path: [[[260, 1180], [420, 960], [700, 900], [880, 860]], [[1170, 860], [1400, 880], [1640, 820], [1820, 700]]] },
    { region: "CONTACT", plate: 5, night: true, sky: "#22324f", ground: "#4d6b70", ground2: "#5a7a79", ground3: "#43616a",
      water: "#3f6a80", shore: "#8a9a9a", pathCol: "#c9b98e", tuft: "rgba(220,230,240,0.18)",
      path: [[[300, 1180], [520, 940], [800, 860], [1100, 900], [1300, 880]]],
      lake: [[1720, 1000, 230, 110]] }
  ];

  var spreadTex = THEMES.map(function (t, i) { return pageTextures(paintSpread(t, 911 + i * 77)); });

  // ---------- Book Body ----------
  var matCover = addGrain(new THREE.MeshStandardMaterial({ color: "#2b4467", roughness: 0.85, metalness: 0, flatShading: true }));
  var matCoverEdge = addGrain(new THREE.MeshStandardMaterial({ color: "#223753", roughness: 0.9, flatShading: true }));

  function makeEdgeTex() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 64;
    var g = c.getContext("2d");
    g.fillStyle = "#e0d1ae";
    g.fillRect(0, 0, 256, 64);
    for (var y = 0; y < 64; y += 3) {
      g.fillStyle = y % 6 === 0 ? "rgba(140,112,70,0.38)" : "rgba(255,248,230,0.5)";
      g.fillRect(0, y, 256, 1);
    }
    var t = srgb(new THREE.CanvasTexture(c));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  var matEdge = new THREE.MeshStandardMaterial({ map: makeEdgeTex(), roughness: 1 });

  box(bookRoot, 0, -0.3, 0, 14.9, 0.2, 9.7, matCover);
  box(bookRoot, 0, -0.3, -4.86, 1.3, 0.34, 0.12, matCoverEdge);
  [-1, 1].forEach(function (s) {
    var block = box(bookRoot, s * 3.44, 0.0, 0, 6.86, 0.42, 8.9, matEdge);
    block.castShadow = true;
  });
  // gold tooling on the board rim
  [-1, 1].forEach(function (s) {
    box(bookRoot, 0, -0.197, s * 4.7, 14.4, 0.01, 0.035, "#b08a4c");
    box(bookRoot, s * 7.3, -0.197, 0, 0.035, 0.01, 9.4, "#b08a4c");
  });

  function pageGeometry(side) {
    var geo = new THREE.PlaneGeometry(PAGE_W, PAGE_D, 24, 2);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var lx = pos.getX(i);
      var u = side < 0 ? (PAGE_W / 2 - lx) / PAGE_W : (lx + PAGE_W / 2) / PAGE_W;
      pos.setZ(i, pageLift(u));
    }
    geo.computeVertexNormals();
    return geo;
  }
  function pageLift(u) {
    var arch = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * 0.12 - u * u * 0.05;
    return arch;
  }

  function basePage(side) {
    var m = new THREE.Mesh(pageGeometry(side), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(side * PAGE_W / 2, 0.24, 0);
    m.receiveShadow = true;
    bookRoot.add(m);
    return m;
  }
  var leftPage = basePage(-1);
  var rightPage = basePage(1);

  // red ribbon bookmark over the front edge
  (function () {
    var rb = grp(bookRoot, 0.3, 4.46, 0, 0, 0.2);
    poly(rb, [[-0.17, 0], [0.17, 0], [0.17, -0.95], [0, -0.78], [-0.17, -0.95]], 0.02, C.red, 0, 0, 0);
  })();

  // ---------- Turning Sheet (front = current right page, back = next left page) ----------
  var turnGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_D, 36, 3);
  turnGeo.translate(PAGE_W / 2, 0, 0);
  var turnBase = turnGeo.attributes.position.array.slice();
  var turnFrontMat = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.FrontSide });
  var turnBackMat = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.BackSide });
  var turnFront = new THREE.Mesh(turnGeo, turnFrontMat);
  var turnBack = new THREE.Mesh(turnGeo, turnBackMat);
  [turnFront, turnBack].forEach(function (m) {
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.25, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    m.visible = false;
    bookRoot.add(m);
  });

  function updateTurnSheet(frac) {
    var show = frac > 0.004 && frac < 0.996;
    turnFront.visible = turnBack.visible = show;
    if (!show) return;
    var angle = (1 - Math.cos(frac * Math.PI)) * 0.5 * Math.PI;
    var bend = Math.sin(angle) * 0.42;
    var pos = turnGeo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var bx = turnBase[i * 3];
      var by = turnBase[i * 3 + 1];
      var u = bx / PAGE_W;
      var a = angle - bend * u * u;
      pos.setXYZ(i, Math.cos(a) * bx, by, Math.sin(a) * bx + pageLift(u) + 0.012);
    }
    pos.needsUpdate = true;
    turnGeo.computeVertexNormals();
  }

  var texKey = "";
  function syncPageTextures(baseIdx, frac) {
    var next = Math.min(spreadTex.length - 1, baseIdx + 1);
    var turning = frac > 0.004 && baseIdx < spreadTex.length - 1;
    var key = baseIdx + ":" + (turning ? 1 : 0);
    if (key === texKey) return;
    texKey = key;
    leftPage.material.map = spreadTex[baseIdx].L;
    rightPage.material.map = turning ? spreadTex[next].R : spreadTex[baseIdx].R;
    turnFrontMat.map = spreadTex[baseIdx].R;
    turnBackMat.map = spreadTex[next].Lback;
    [leftPage.material, rightPage.material, turnFrontMat, turnBackMat].forEach(function (m) { m.needsUpdate = true; });
  }

  // ---------- Five Pop-Up Spreads ----------
  var spreads = [];
  var anchors = [];
  for (var spIdx = 0; spIdx < 5; spIdx++) {
    var sg = new THREE.Group();
    sg.position.set(0, 0.27, 0);
    bookRoot.add(sg);
    spreads.push(sg);
  }

  function lightBeamMat(col, opacity) {
    return new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: opacity || 0.5, side: THREE.DoubleSide, depthWrite: false });
  }
  function flatTri(g, a, b, c, material) {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(a.concat(b, c), 3));
    var m = new THREE.Mesh(geo, material);
    g.add(m);
    return m;
  }

  function glassPrism(g, r, h) {
    var geo = new THREE.CylinderGeometry(r, r, h, 3);
    var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: "#e6f6ff", emissive: "#9fd3f0", emissiveIntensity: 0.22, roughness: 0.1, metalness: 0,
      transparent: true, opacity: 0.62, flatShading: true
    }));
    m.castShadow = true;
    var edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    m.add(edges);
    g.add(m);
    return m;
  }

  function rainbowArch(g, R, band) {
    var cols = ["#c65138", "#e2873c", "#e7b959", "#86ad68", "#4f8fa8", "#6b609c"];
    function arc(r0, r1) {
      var pts = [], k;
      for (k = 0; k <= 24; k++) pts.push([Math.cos(Math.PI * k / 24) * r1, Math.sin(Math.PI * k / 24) * r1]);
      for (k = 24; k >= 0; k--) pts.push([Math.cos(Math.PI * k / 24) * r0, Math.sin(Math.PI * k / 24) * r0]);
      return pts;
    }
    poly(g, arc(R - cols.length * band - 0.06, R + 0.06), 0.05, C.edge, 0, 0, -0.03);
    for (var i = 0; i < cols.length; i++) poly(g, arc(R - (i + 1) * band, R - i * band), 0.05, cols[i], 0, 0, 0.0 + i * 0.004);
    [-1, 1].forEach(function (s) {
      var cx = s * (R - cols.length * band / 2);
      quad(g, [cx - 0.3, 0.015, 0.02], [cx + 0.3, 0.015, 0.02], [cx + 0.34, 0.015, 0.22], [cx - 0.26, 0.015, 0.22], "#d0b685");
    });
  }

  // ===== SPREAD 0 · HOME — Prism Valley =====
  (function (g) {
    ridge(grp(g, -3.6, -3.7), 5.6, 2.3, "#6c9892");
    ridge(grp(g, 3.4, -3.85), 6.2, 2.7, "#87a596");
    sun(grp(g, -1.4, -3.2), 2.9);
    cloud(grp(g, -5.2, -2.9), 2.6);
    cloud(grp(g, 5.4, -3.0, 0, 1.1), 3.1);
    cloud(grp(g, 0.6, -3.4, 0, 0.8), 3.4);

    pine(grp(g, -5.8, -1.6), 1.9);
    pine(grp(g, -5.0, -2.3), 2.3);
    pine(grp(g, -4.4, -1.4), 1.5, "#3f6f5c");
    pine(grp(g, 6.0, -1.9), 2.2);
    pine(grp(g, 5.4, -1.2), 1.6, "#3f6f5c");
    bloomTree(grp(g, -5.6, 1.2), 2.0, "#e2a59c");
    bloomTree(grp(g, 5.9, 1.0), 1.8, "#c9b86a");

    // rainbow arch + prism centrepiece on the right page
    rainbowArch(grp(g, 3.8, -1.9), 1.9, 0.17);
    var prismRoot = makeInteractive(grp(g, 1.9, -0.2), 0);
    tube(prismRoot, 0, 0.22, 0, 0.62, 0.72, 0.44, C.stone, 8);
    tube(prismRoot, 0, 0.47, 0, 0.7, 0.7, 0.07, C.honey, 8);
    var prism = glassPrism(prismRoot, 0.55, 1.2);
    prism.position.y = 1.15;
    prism.rotation.y = Math.PI / 6;
    animatedProps.push({ mesh: prism, kind: "spin", baseY: 1.15 });
    var beams = grp(g, 0, 0);
    flatTri(beams, [-2.6, 1.05, 0.3], [1.75, 1.18, -0.2], [-2.6, 1.3, 0.25], lightBeamMat(0xfff4cf, 0.55));
    var fanCols = [0xc65138, 0xe2873c, 0xe7b959, 0x86ad68, 0x4f8fa8, 0x6b609c];
    fanCols.forEach(function (col, i) {
      var y0 = 1.95 - i * 0.07;
      flatTri(beams, [2.05, 1.15, -0.2], [3.0 + i * 0.22, y0, -1.7], [3.2 + i * 0.22, y0 - 0.05, -1.7], lightBeamMat(col, 0.55));
    });
    anchors[0] = new THREE.Vector3(1.9, 2.1, -0.2);

    // Lei, the cat and a welcome sign on the left page
    standee(g, drawLei("wave"), -2.6, 0.5, 2.6, 0.8);
    standee(g, drawCat(), -1.45, 1.25, 1.19, 1.0);
    sign(grp(g, -0.5, 2.3, -0.25, 1.35), "LEI LIU");
    lantern(g, -3.6, 0, -0.4, 1.1);
    beam(g, [-3.6, 0, -0.4], [-3.6, 1.15, -0.4], 0.03, C.wood);

    [[-4.6, 2.3], [-3.2, 2.9], [0.6, 1.4], [4.4, 2.6], [2.6, 3.0], [-1.0, -1.4]].forEach(function (p, i) {
      if (i % 2) daisies(grp(g, p[0], p[1]), 0.5); else grass(grp(g, p[0], p[1]), 0.5);
    });
  })(spreads[0]);

  // ===== SPREAD 1 · ABOUT — The Study Cottage =====
  (function (g) {
    ridge(grp(g, 0, -3.9), 11.6, 1.9, "#8aa9a3");
    cloud(grp(g, -3.0, -3.3), 3.0);
    cloud(grp(g, 4.8, -3.4, 0, 0.9), 3.3);

    var cottage = makeInteractive(grp(g, 2.6, -1.5, -0.12, 2.1), 1);
    house(cottage, C.red, C.deep);
    flag(cottage, 0, 1.36, 0, 0.36, C.ochre);
    fence(grp(g, 2.5, 0.6, -0.1, 0.9), 4);
    pine(grp(g, 5.5, -2.2), 2.4);
    pine(grp(g, 6.1, -0.9), 1.6, "#3f6f5c");
    bloomTree(grp(g, 0.6, -2.4), 2.1, "#c9b86a");

    // bookshelf + reading desk on the left page
    var shelf = grp(g, -4.1, -2.0, 0.08);
    box(shelf, 0, 1.1, -0.2, 1.9, 2.2, 0.08, "#8a5a37");
    [-1, 1].forEach(function (s) { box(shelf, s * 0.95, 1.1, 0, 0.1, 2.2, 0.5, C.wood); });
    for (var j = 0; j < 4; j++) box(shelf, 0, 0.08 + j * 0.7, 0, 1.9, 0.08, 0.5, C.wood);
    for (var k = 0; k < 3; k++) books(shelf, -0.8, 0.12 + k * 0.7, 0.02, 15);
    box(shelf, 0, 2.24, 0.02, 2.06, 0.1, 0.56, C.deep);
    foldTab(shelf, 1.6);

    var desk = makeInteractive(grp(g, -1.7, 0.2, 0.15), 1);
    box(desk, 0, 0.78, 0, 1.8, 0.08, 0.86, C.wood);
    [[-0.8, -0.36], [0.8, -0.36], [-0.8, 0.36], [0.8, 0.36]].forEach(function (p) { beam(desk, [p[0], 0, p[1]], [p[0], 0.75, p[1]], 0.04, C.deep); });
    quad(desk, [-0.55, 0.83, -0.1], [-0.02, 0.86, -0.15], [-0.02, 0.86, 0.25], [-0.55, 0.83, 0.3], "#fbf1d8");
    quad(desk, [0.02, 0.86, -0.15], [0.55, 0.83, -0.1], [0.55, 0.83, 0.3], [0.02, 0.86, 0.25], "#f1e2bf");
    tube(desk, 0.62, 0.86, -0.22, 0.12, 0.14, 0.05, C.ochre, 10);
    beam(desk, [0.62, 0.86, -0.22], [0.52, 1.42, -0.22], 0.022, C.ochre);
    var shade = tube(desk, 0.4, 1.46, -0.2, 0.06, 0.24, 0.22, C.teal, 10);
    shade.rotation.z = 0.5;
    ball(desk, 0.36, 1.38, -0.2, 0.07, glow("#ffe7a3", 1.2));
    var deskLight = new THREE.PointLight(0xffcf7a, 1.0, 5, 1.6);
    deskLight.position.set(0.3, 1.3, 0.1);
    desk.add(deskLight);
    animatedProps.push({ light: deskLight, kind: "pulse", base: 1.0 });
    books(desk, -0.8, 0.82, -0.28, 3);

    standee(g, drawLei("book"), -3.4, 0.9, 2.48, 0.8, 0.12);
    standee(g, drawCat(), 1.0, 1.2, 1.06, 1.0, -0.2);
    sign(grp(g, 0.2, 2.6, -0.2, 1.35), "ABOUT");
    anchors[1] = new THREE.Vector3(2.6, 3.0, -1.5);

    [[-5.2, 2.4], [-0.4, 3.0], [4.6, 2.2], [5.6, 3.0], [-2.6, 2.9]].forEach(function (p, i) {
      if (i % 2) grass(grp(g, p[0], p[1]), 0.5); else daisies(grp(g, p[0], p[1]), 0.48);
    });
  })(spreads[1]);

  // ===== SPREAD 2 · RESEARCH — Spectral Workbench =====
  (function (g) {
    ridge(grp(g, -2.4, -3.9), 6.6, 1.7, "#8193a5");
    cloud(grp(g, 1.6, -3.4), 3.0);
    star(grp(g, 4.6, -3.6), 3.2, 0.2);

    // observatory tower at the back left
    var obs = grp(g, -4.6, -2.6, 0.2);
    tube(obs, 0, 0.95, 0, 0.72, 0.85, 1.9, "#e4c68f", 10);
    tube(obs, 0, 1.92, 0, 0.82, 0.82, 0.1, C.wood, 10);
    var dome = mesh(obs, new THREE.SphereGeometry(0.76, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#8fa6b0", 0, 1.96, 0);
    dome.castShadow = true;
    box(obs, 0, 2.35, 0.55, 0.22, 0.6, 0.2, "#3e5558");
    beam(obs, [0, 2.3, 0.3], [0.7, 3.1, 0.9], 0.11, C.ochre, 8);
    poly(obs, [[-0.2, 0], [0.2, 0], [0.2, 0.5], [0, 0.62], [-0.2, 0.5]], 0.06, C.wood, 0, 0, 0.8);
    flag(obs, 0, 2.7, 0, 0.36, C.teal);
    foldTab(obs, 1.2);

    // optical bench across the gutter: source → coded aperture → prism → spectral cube
    box(g, 0.2, 0.18, -0.4, 7.4, 0.12, 0.5, C.wood);
    [-3.2, 3.4].forEach(function (x) { box(g, x, 0.07, -0.4, 0.3, 0.14, 0.7, C.deep); });
    lantern(g, -3.2, 0.24, -0.4, 1.3, true);

    var mask = grp(g, -1.7, -0.4, -0.95, 1.15);
    box(mask, 0, 0.55, 0, 0.12, 0.7, 0.3, C.deep);
    box(mask, 0, 1.25, 0, 0.1, 1.15, 1.15, C.honey);
    box(mask, 0.055, 1.25, 0, 0.01, 1.0, 1.0, "#f6ead0");
    for (var mx = 0; mx < 5; mx++) {
      for (var my = 0; my < 5; my++) {
        if ((mx * 3 + my * 5) % 3 !== 0) box(mask, 0.065, 0.83 + my * 0.21, -0.42 + mx * 0.21, 0.02, 0.18, 0.18, "#24324a");
      }
    }

    var prismStand = grp(g, 0.3, -0.4);
    box(prismStand, 0, 0.5, 0, 0.5, 0.5, 0.5, C.stone);
    var cprism = glassPrism(prismStand, 0.48, 0.95);
    cprism.position.y = 1.25;
    cprism.rotation.y = Math.PI / 2;

    var beams = grp(g, 0, 0);
    flatTri(beams, [-3.0, 1.18, -0.4], [0.2, 1.22, -0.45], [-3.0, 1.3, -0.35], lightBeamMat(0xfff4cf, 0.5));
    var spec = ["#6b609c", "#4f6fb0", "#4f8fa8", "#86ad68", "#e7b959", "#e2873c", "#c65138"];
    spec.forEach(function (col, i) {
      flatTri(beams, [0.5, 1.25, -0.4], [2.0, 0.95 + i * 0.1, -0.4], [2.0, 1.0 + i * 0.1, -0.4], lightBeamMat(col, 0.6));
    });

    var cube = makeInteractive(grp(g, 2.75, -0.4, -0.85, 1.15), 2);
    box(cube, 0, 0.45, 0, 1.0, 0.5, 0.9, C.stone);
    spec.forEach(function (col, i) {
      var slab = box(cube, -0.3 + i * 0.1, 1.25 + i * 0.07, 0.25 - i * 0.08, 0.06, 1.05, 1.05, col);
      animatedProps.push({ mesh: slab, kind: "wave", phase: i * 0.6, baseY: slab.position.y });
    });
    anchors[2] = new THREE.Vector3(2.75, 2.65, -0.4);

    // chalkboard with the forward model
    var board = grp(g, -3.9, 1.5, 0.3);
    beam(board, [-0.6, 0, 0.15], [-0.45, 1.5, 0], 0.035, C.wood);
    beam(board, [0.6, 0, 0.15], [0.45, 1.5, 0], 0.035, C.wood);
    box(board, 0, 0.98, 0.02, 1.36, 0.94, 0.06, C.wood);
    var chalk = document.createElement("canvas");
    chalk.width = 512; chalk.height = 340;
    var cg = chalk.getContext("2d");
    cg.fillStyle = "#2f4a3f"; cg.fillRect(0, 0, 512, 340);
    cg.fillStyle = "rgba(255,255,255,0.05)";
    for (var cs = 0; cs < 300; cs++) cg.fillRect(Math.random() * 512, Math.random() * 340, 3, 1);
    cg.fillStyle = "#f2efe2"; cg.textAlign = "center";
    cg.font = "italic 600 70px Georgia, serif"; cg.fillText("y = Φx + n", 256, 130);
    cg.font = "italic 40px Georgia, serif"; cg.fillText("min ‖y − Φx‖² + λR(x)", 256, 230);
    cg.strokeStyle = "#e7b959"; cg.lineWidth = 4;
    cg.beginPath(); cg.moveTo(90, 275); cg.lineTo(420, 275); cg.stroke();
    var chalkTex = srgb(new THREE.CanvasTexture(chalk));
    chalkTex.anisotropy = maxAniso;
    var chalkMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.81), new THREE.MeshStandardMaterial({ map: chalkTex, roughness: 1 }));
    chalkMesh.position.set(0, 0.98, 0.056);
    board.add(chalkMesh);
    foldTab(board, 1.0);

    folios(grp(g, 5.0, 1.2, -0.3, 1.0));
    sign(grp(g, 3.3, 2.7, 0.1, 1.35), "PR · TMM · TGRS");
    standee(g, drawLei("book"), -0.9, 1.6, 2.36, 0.8, 0.1);
    bloomTree(grp(g, 5.9, -1.4), 2.1, "#b6a86a");
    pine(grp(g, 6.1, -2.6), 2.0);

    [[-5.6, 2.8], [1.3, 2.7], [3.0, 2.2], [-2.4, 3.0]].forEach(function (p, i) {
      if (i % 2) daisies(grp(g, p[0], p[1]), 0.45); else grass(grp(g, p[0], p[1]), 0.45, "#7d8f5a");
    });
  })(spreads[2]);

  // ===== SPREAD 3 · NOTES — Riverside Notes =====
  (function (g) {
    ridge(grp(g, -3.6, -3.9), 5.6, 2.1, "#7fa39b");
    ridge(grp(g, 3.6, -3.9), 5.6, 2.4, "#6c9892");
    sun(grp(g, 2.2, -3.4), 3.0, "#f3c35e");
    cloud(grp(g, -4.6, -3.0), 2.8);

    waves(grp(g, 0.1, -2.4, 0, 0.9), 1.6, 0.42);
    waves(grp(g, -0.1, 2.9, 0, 1.0), 1.6, 0.42);

    // footbridge across the painted river
    var bridge = grp(g, 0, 0.3);
    for (var i = 0; i < 13; i++) {
      var x = -1.5 + i * 0.25;
      var y = 0.12 + 0.45 * Math.cos(x * Math.PI / 3.2);
      var plank = box(bridge, x, y, 0, 0.22, 0.08, 0.95, i % 3 === 0 ? "#e9bf7d" : "#c7975c");
      plank.rotation.z = -0.38 * x / 1.5;
    }
    [-0.5, 0.5].forEach(function (z) {
      for (var k = 0; k < 12; k++) {
        var x0 = -1.5 + k * 0.25, x1 = x0 + 0.25;
        var f = function (xx) { return 0.62 + 0.45 * Math.cos(xx * Math.PI / 3.2); };
        beam(bridge, [x0, f(x0), z], [x1, f(x1), z], 0.03, "#8d6040", 5);
        if (k % 3 === 0) beam(bridge, [x0, f(x0), z], [x0, f(x0) - 0.5, z], 0.025, C.honey, 4);
      }
    });

    // boat on the river
    var boatG = grp(g, 0.05, 1.9, 0.3, 0.8);
    poly(boatG, [[-0.62, 0.22], [0.70, 0.22], [0.43, 0], [-0.43, 0]], 0.38, C.red, 0, 0, -0.14);
    beam(boatG, [0, 0.2, 0], [0, 1.34, 0], 0.027, C.wood);
    poly(boatG, [[-0.045, 1.28], [-0.5, 0.36], [-0.045, 0.42]], 0.025, C.edge);
    poly(boatG, [[0.05, 1.08], [0.49, 0.39], [0.05, 0.44]], 0.025, C.honey);
    animatedProps.push({ mesh: boatG, kind: "bob", baseY: 0 });

    // camera on tripod + photographer on the left page
    var cam = grp(g, -3.0, 0.2, 0.4);
    [[-0.35, 0.25], [0.35, 0.25], [0, -0.4]].forEach(function (p) { beam(cam, [p[0], 0, p[1]], [0, 1.2, 0], 0.03, C.deep); });
    box(cam, 0, 1.42, 0, 0.64, 0.42, 0.32, "#2b3446");
    box(cam, -0.14, 1.68, 0, 0.24, 0.1, 0.24, "#2b3446");
    var lens = tube(cam, 0.05, 1.42, 0.24, 0.15, 0.17, 0.22, "#1a2130", 14);
    lens.rotation.x = Math.PI / 2;
    var glass = tube(cam, 0.05, 1.42, 0.36, 0.1, 0.1, 0.02, glow("#5fa6c9", 0.5), 14);
    glass.rotation.x = Math.PI / 2;
    box(cam, 0.2, 1.68, 0, 0.12, 0.08, 0.16, C.edge);
    standee(g, drawLei("camera"), -4.4, 1.1, 2.48, 0.8, 0.25);
    bloomTree(grp(g, -5.4, -1.6), 2.3, "#e8a8b4");
    bloomTree(grp(g, -1.8, -2.0), 1.7, "#efc0c8");
    pine(grp(g, -6.0, 0.4), 1.6);

    // two easels with photos from the notes
    function easel(parent, x, z, ry, tex) {
      var e = grp(parent, x, z, ry);
      beam(e, [-0.5, 0, 0.2], [-0.12, 2.0, 0], 0.04, C.wood);
      beam(e, [0.5, 0, 0.2], [0.12, 2.0, 0], 0.04, C.wood);
      beam(e, [0, 0, -0.5], [0, 1.85, 0], 0.035, C.wood);
      box(e, 0, 0.74, 0.18, 1.25, 0.06, 0.16, C.wood);
      box(e, 0, 1.3, 0.13, 1.36, 1.04, 0.06, C.deep);
      var photo = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.86), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
      photo.position.set(0, 1.3, 0.165);
      e.add(photo);
      foldTab(e, 0.9);
      return { root: e, photo: photo };
    }
    function photoArt(kind) {
      var c = document.createElement("canvas");
      c.width = 320; c.height = 240;
      var pg = c.getContext("2d");
      if (kind === "day") {
        pg.fillStyle = "#9cc7dc"; pg.fillRect(0, 0, 320, 240);
        ell(pg, 236, 60, 28, 28, "#f4c864");
        shape(pg, [[0, 180], [100, 92], [210, 180]], "#5d8b70");
        shape(pg, [[120, 186], [236, 100], [320, 186]], "#3f6c58");
        pg.fillStyle = "#86ad74"; pg.fillRect(0, 170, 320, 70);
      } else {
        pg.fillStyle = "#1e2e4b"; pg.fillRect(0, 0, 320, 240);
        ell(pg, 230, 66, 24, 24, "#f7df94");
        ell(pg, 241, 58, 21, 21, "#1e2e4b");
        pg.fillStyle = "#e8f1ff";
        [[48, 48], [104, 34], [160, 64], [76, 92], [282, 40]].forEach(function (s) { pg.fillRect(s[0], s[1], 4, 4); });
        pg.fillStyle = "#2c4570"; pg.fillRect(0, 164, 320, 76);
        pg.fillStyle = "#e0a943"; pg.fillRect(204, 176, 52, 8); pg.fillRect(216, 196, 28, 6);
      }
      return srgb(new THREE.CanvasTexture(c));
    }
    var easelRoot = makeInteractive(grp(g, 0, 0), 3);
    var e1 = easel(easelRoot, 3.0, -1.2, -0.18, photoArt("day"));
    var e2 = easel(easelRoot, 4.7, 0.3, -0.38, photoArt("night"));
    anchors[3] = new THREE.Vector3(3.0, 2.7, -1.2);

    var thumbs = document.querySelectorAll('.book-artifact[data-artifact="gallery"] .notes-thumb img');
    var loader = new THREE.TextureLoader();
    [e1, e2].forEach(function (e, i) {
      var img = thumbs[i];
      var src = img && (img.currentSrc || img.getAttribute("src"));
      if (!src || /off\.jpg$/.test(src)) return;
      loader.load(src, function (tex) {
        srgb(tex);
        tex.anisotropy = maxAniso;
        e.photo.material.map = tex;
        e.photo.material.needsUpdate = true;
      });
    });

    pine(grp(g, 6.0, -2.2), 2.3);
    pine(grp(g, 5.4, -2.8), 1.8, "#3f6f5c");
    [[-1.6, 2.6], [2.0, 2.4], [5.6, 2.6], [-5.6, 2.8], [3.4, 1.6]].forEach(function (p, i) {
      if (i % 2) grass(grp(g, p[0], p[1]), 0.5); else daisies(grp(g, p[0], p[1]), 0.5);
    });
  })(spreads[3]);

  // ===== SPREAD 4 · CONTACT — Lantern Post (night) =====
  (function (g) {
    ridge(grp(g, -1.8, -3.95), 8.4, 1.8, "#3f5670");
    moon(grp(g, -4.4, -3.2), 3.0);
    [[-2.2, -3.4, 3.3], [0.4, -3.6, 3.6], [2.4, -3.3, 3.0], [-5.8, -2.6, 2.4], [1.2, -2.9, 2.6]].forEach(function (s, i) {
      star(grp(g, s[0], s[1]), s[2], 0.14 + (i % 2) * 0.06);
    });

    // lighthouse with sweeping beams on the right page
    var lh = grp(g, 5.0, -2.2, 0, 0.95);
    var stripes = ["#e9d3ac", C.red, "#f1dcb6", C.red, "#eddbb7"];
    for (var j = 0; j < 5; j++) tube(lh, 0, 0.40 + j * 0.58, 0, 0.77 - (j + 1) * 0.072, 0.77 - j * 0.072, 0.6, stripes[j], 10);
    for (var w = 0; w < 3; w++) box(lh, 0, 0.78 + w * 0.77, 0.72 - w * 0.092 - 0.02, 0.13, 0.28, 0.08, glow("#f6c766", 0.5));
    tube(lh, 0, 3.01, 0, 0.60, 0.53, 0.15, C.wood, 10);
    tube(lh, 0, 3.39, 0, 0.39, 0.39, 0.65, glow("#ffd779", 1.0), 8);
    for (var b = 0; b < 8; b++) {
      var a = b * Math.PI / 4;
      beam(lh, [0.415 * Math.sin(a), 3.05, 0.415 * Math.cos(a)], [0.415 * Math.sin(a), 3.74, 0.415 * Math.cos(a)], 0.032, "#435954", 4);
    }
    tube(lh, 0, 3.76, 0, 0.50, 0.53, 0.11, C.wood, 8);
    tube(lh, 0, 3.99, 0, 0, 0.57, 0.46, C.red, 8);
    flag(lh, 0, 4.17, 0, 0.4);
    var sweep = new THREE.Group();
    sweep.position.y = 3.42;
    lh.add(sweep);
    [-1, 1].forEach(function (s) {
      var beamMat = lightBeamMat(0xffd98a, 0.32);
      beamMat.blending = THREE.AdditiveBlending;
      flatTri(sweep, [s * 0.3, 0, 0], [s * 2.8, 0.4, 0.4], [s * 2.8, -0.25, 0.4], beamMat);
    });
    animatedProps.push({ mesh: sweep, kind: "rotate", speed: 0.55 });
    var lhLight = new THREE.PointLight(0xffd88a, 1.1, 8, 1.4);
    lhLight.position.set(0, 3.4, 0.6);
    lh.add(lhLight);
    foldTab(lh, 1.4);
    waves(grp(g, 4.8, 1.4, -0.1, 1.2), 2.2, 0.5, "#5d8fa3");

    // post office on the left page
    var po = grp(g, -3.4, -1.6, 0.1, 1.9);
    house(po, C.teal, "#2f5a58", "#e3c18c");
    lantern(g, -2.0, 0, -0.5, 1.0, true);
    beam(g, [-2.0, 0, -0.5], [-2.0, 1.0, -0.5], 0.03, C.wood);

    // the red postbox centrepiece
    var post = makeInteractive(grp(g, 1.3, 0.1), 4);
    box(post, 0, 0.12, 0, 0.98, 0.24, 0.82, "#7a3a2e");
    box(post, 0, 1.0, 0, 0.82, 1.6, 0.68, C.red);
    var cap = tube(post, 0, 1.8, 0, 0.41, 0.41, 0.68, C.red, 16);
    cap.rotation.x = Math.PI / 2;
    box(post, 0, 1.42, 0.345, 0.5, 0.07, 0.02, "#3a1f1a");
    box(post, 0, 1.12, 0.35, 0.42, 0.26, 0.015, C.ochre);
    box(post, 0, 1.12, 0.36, 0.3, 0.05, 0.01, C.deep);
    ball(post, 0, 2.25, 0, 0.08, C.ochre);
    anchors[4] = new THREE.Vector3(1.3, 2.5, 0.1);

    // paper airplane circling the postbox
    var plane = new THREE.Group();
    tri(plane, [0.45, 0, 0], [-0.35, 0, -0.32], [-0.2, 0.02, 0], C.edge);
    tri(plane, [0.45, 0, 0], [-0.35, 0, 0.32], [-0.2, 0.02, 0], "#f1e2bf");
    tri(plane, [0.45, 0, 0], [-0.3, -0.12, 0], [-0.2, 0.02, 0], "#e3cf9e");
    g.add(plane);
    animatedProps.push({ mesh: plane, kind: "fly", cx: 1.3, cz: 0.1, r: 1.5, y: 2.7 });

    function envelope(parent, x, z, ry) {
      var e = grp(parent, x, z, ry);
      box(e, 0, 0.03, 0, 0.6, 0.04, 0.4, "#fbf1d8");
      tri(e, [-0.3, 0.055, -0.2], [0.3, 0.055, -0.2], [0, 0.055, 0.05], "#e8d3a2");
      ball(e, 0, 0.07, 0.03, 0.04, C.red);
    }
    envelope(g, 0.0, 1.6, 0.3);
    envelope(g, 0.6, 2.2, -0.4);
    envelope(g, 2.4, 1.9, 0.9);

    standee(g, drawLei("letter"), -0.9, 0.8, 2.48, 0.8, 0.1);
    standee(g, drawCat(), 2.6, 1.0, 1.06, 1.0, -0.25);
    pine(grp(g, -5.8, -0.6), 2.0, "#2a4e4a", "#234240");
    pine(grp(g, -5.2, 0.6), 1.5, "#2a4e4a", "#234240");
    sign(grp(g, -4.4, 2.4, 0.2, 1.35), "POST");
    [[-2.6, 2.8], [3.2, 3.0], [-5.6, 2.6]].forEach(function (p) { grass(grp(g, p[0], p[1]), 0.45, "#3e6a5c"); });
  })(spreads[4]);

  // ---------- Pop-Up Fold ----------
  function easeOutBack(t) {
    var c1 = 1.3, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function applySpreadFold(group, openAmt) {
    if (openAmt <= 0.01) {
      group.visible = false;
      return;
    }
    group.visible = true;
    var k = Math.max(0, Math.min(1, openAmt));
    group.scale.set(1, Math.max(0.01, easeOutBack(k)), 1);
    group.position.z = (1 - k) * -0.4;
  }

  // ---------- Orbit, Hover, Click ----------
  var orbitYaw = 0, orbitPitch = 0, targetYaw = 0, targetPitch = 0;
  var pointerNdc = new THREE.Vector2(0, 0);
  var raycaster = new THREE.Raycaster();
  var isDragging = false, dragMoved = false, dragStartX = 0, dragStartY = 0;
  var hoveredRoot = null;

  function pickRoot() {
    raycaster.setFromCamera(pointerNdc, camera);
    var hits = raycaster.intersectObjects(clickableMeshes, false);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      if (o.userData.chapterIdx === activeChapter && spreads[activeChapter].visible) return o.userData.hoverRoot;
    }
    return null;
  }

  renderer.domElement.addEventListener("pointerdown", function (e) {
    if (readerOpen) return;
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    renderer.domElement.style.cursor = "grabbing";
  });

  window.addEventListener("pointermove", function (e) {
    var rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    if (isDragging) {
      var dx = e.clientX - dragStartX, dy = e.clientY - dragStartY;
      var moveThresh = e.pointerType === "touch" ? 10 : 4;
      if (Math.hypot(dx, dy) > moveThresh) dragMoved = true;
      targetYaw = Math.max(-0.6, Math.min(0.6, targetYaw + dx * 0.0045));
      targetPitch = Math.max(-0.2, Math.min(0.3, targetPitch + dy * 0.003));
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    } else if (!readerOpen && e.target === renderer.domElement) {
      hoveredRoot = pickRoot();
      renderer.domElement.style.cursor = hoveredRoot ? "pointer" : "grab";
    }
  });

  window.addEventListener("pointerup", function () {
    if (!isDragging) return;
    isDragging = false;
    renderer.domElement.style.cursor = "grab";
  });

  renderer.domElement.addEventListener("click", function () {
    if (dragMoved || readerOpen) return;
    if (pickRoot()) openReader(activeChapter);
  });

  var wheelLockUntil = 0;
  stageEl.addEventListener("wheel", function (e) {
    if (readerOpen) return;
    if (e.target && e.target.closest && e.target.closest(".book-toc-popover")) return;
    var now = Date.now();
    if (now < wheelLockUntil || Math.abs(e.deltaY) < 22) return;
    wheelLockUntil = now + 700;
    if (e.deltaY > 0 && activeChapter < CHAPTERS.length - 1) goToPage(activeChapter + 1);
    else if (e.deltaY < 0 && activeChapter > 0) goToPage(activeChapter - 1);
  }, { passive: true });

  // ---------- UI Bindings ----------
  if (prevBtn) prevBtn.addEventListener("click", function () { goToPage(activeChapter - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { goToPage(activeChapter + 1); });
  if (brandBtn) brandBtn.addEventListener("click", function () { closeReader(); goToPage(0); });
  if (readBtn) readBtn.addEventListener("click", function () { openReader(); });
  if (pinEl) pinEl.addEventListener("click", function () { openReader(); });
  document.querySelectorAll("[data-overlay-close]").forEach(function (btn) {
    btn.addEventListener("click", closeReader);
  });
  if (readerBackdrop) {
    readerBackdrop.addEventListener("click", function (e) {
      if (e.target === readerBackdrop) closeReader();
    });
  }

  if (sliderEl) {
    sliderEl.addEventListener("input", function () {
      isScrubbing = true;
      turnTween = null;
      var val = parseFloat(this.value);
      targetPos = val;
      pagePos = val;
      var nearest = Math.round(val);
      if (nearest !== activeChapter) updateUI(nearest);
    });
    sliderEl.addEventListener("change", function () {
      isScrubbing = false;
      goToPage(Math.round(parseFloat(this.value)));
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      targetYaw = 0;
      targetPitch = 0;
      playSoftChime();
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      if (soundIcoOn) soundIcoOn.hidden = !soundOn;
      if (soundIcoOff) soundIcoOff.hidden = soundOn;
      if (soundOn) playSoftChime();
    });
  }

  if (tocBtn && tocPopover) {
    tocBtn.addEventListener("click", function () {
      var open = tocPopover.hidden;
      tocPopover.hidden = !open;
      tocBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  if (tocCloseBtn) tocCloseBtn.addEventListener("click", closeToc);

  document.querySelectorAll("[data-book-page]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeToc();
      goToPage(parseInt(this.getAttribute("data-book-page"), 10));
    });
  });

  // ---------- Overlay Copy Buttons & Live OpenAlex Citations ----------
  document.querySelectorAll("[data-overlay-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-overlay-copy") || "";
      if (!text || !navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(text).then(function () {
        btn.setAttribute("data-copied", "1");
        btn.textContent = getLang() === "en" ? "Copied ✓" : "已复制 ✓";
        playSoftChime();
        setTimeout(function () {
          btn.removeAttribute("data-copied");
          var l = getLang();
          btn.textContent = btn.getAttribute(l === "en" ? "data-book-en" : "data-book-zh") || "Copy";
        }, 1600);
      });
    });
  });

  if (window.fetch) {
    document.querySelectorAll("[data-overlay-doi]").forEach(function (el) {
      var doi = el.getAttribute("data-overlay-doi");
      if (!doi) return;
      fetch("https://api.openalex.org/works/https://doi.org/" + encodeURIComponent(doi))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && typeof d.cited_by_count === "number") {
            el.textContent = "CITED " + d.cited_by_count;
          }
        })
        .catch(function () {});
    });
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      var next = getLang() === "en" ? "zh" : "en";
      if (window.LEI_GAME && typeof window.LEI_GAME.setLang === "function") {
        window.LEI_GAME.setLang(next);
      } else {
        try { localStorage.setItem("lei_lang", next); } catch (e) {}
        updateUI(activeChapter);
      }
    });
  }

  window.addEventListener("keydown", function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target !== sliderEl) return;
    if (e.key === "Escape") {
      if (readerOpen) closeReader();
      else closeToc();
    } else if (e.key === "ArrowRight" || e.key === "PageDown") {
      goToPage(activeChapter + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      goToPage(activeChapter - 1);
    } else if (!readerOpen && e.key === "Enter" && e.target === document.body) {
      openReader(activeChapter);
    }
  });

  var hashMap = { "#world-start": 0, "#world-profile": 1, "#world-papers": 2, "#world-quests": 3, "#world-contact": 4 };
  if (window.location.hash && hashMap.hasOwnProperty(window.location.hash)) {
    var initIdx = hashMap[window.location.hash];
    pagePos = initIdx;
    targetPos = initIdx;
    updateUI(initIdx);
    if (sliderEl) sliderEl.value = String(initIdx);
  } else {
    updateUI(0);
  }

  // ---------- Render Loop ----------
  var clock = new THREE.Clock();
  var lookTarget = new THREE.Vector3();
  var tmpV = new THREE.Vector3();
  var readZoom = 1;

  function animate() {
    requestAnimationFrame(animate);
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    if (!isScrubbing && turnTween) {
      var p = Math.min(1, (performance.now() - turnTween.start) / turnTween.dur);
      var e = p * p * (3 - 2 * p);
      pagePos = turnTween.from + (turnTween.to - turnTween.from) * e;
      if (p >= 1) {
        pagePos = turnTween.to;
        turnTween = null;
      }
      if (sliderEl) sliderEl.value = pagePos.toFixed(3);
    }

    var baseIdx = Math.min(spreads.length - 1, Math.floor(pagePos + 1e-6));
    var frac = pagePos - baseIdx;
    if (baseIdx >= spreads.length - 1) frac = 0;
    syncPageTextures(baseIdx, frac);
    updateTurnSheet(frac);
    stageEl.classList.toggle("is-turning", frac > 0.004);

    for (var i = 0; i < spreads.length; i++) {
      var openAmt = 0;
      if (i === baseIdx) openAmt = frac < 0.42 ? 1 - frac / 0.42 : 0;
      else if (i === baseIdx + 1) openAmt = frac > 0.58 ? (frac - 0.58) / 0.42 : 0;
      applySpreadFold(spreads[i], openAmt);
    }

    for (var a = 0; a < animatedProps.length; a++) {
      var item = animatedProps[a];
      if (item.kind === "spin") {
        item.mesh.rotation.y = t * 0.6;
        item.mesh.position.y = item.baseY + Math.sin(t * 1.8) * 0.05;
      } else if (item.kind === "wave") {
        item.mesh.position.y = item.baseY + Math.sin(t * 2.2 + item.phase) * 0.05;
      } else if (item.kind === "sway") {
        item.mesh.rotation.z = Math.sin(t * 1.3 + item.phase) * 0.025;
      } else if (item.kind === "bob") {
        item.mesh.position.y = item.baseY + Math.sin(t * 1.6) * 0.04;
        item.mesh.rotation.z = Math.sin(t * 1.2) * 0.05;
      } else if (item.kind === "rotate") {
        item.mesh.rotation.y = t * item.speed;
      } else if (item.kind === "fly") {
        var ang = t * 0.5;
        item.mesh.position.set(item.cx + Math.cos(ang) * item.r, item.y + Math.sin(t * 1.4) * 0.15, item.cz + Math.sin(ang) * item.r * 0.6);
        item.mesh.rotation.y = -ang - Math.PI / 2;
        item.mesh.rotation.z = Math.sin(t * 1.4) * 0.15;
      } else if (item.kind === "pulse" && item.light) {
        item.light.intensity = item.base + Math.sin(t * 3.1) * 0.15;
      }
    }

    for (var h = 0; h < interactiveRoots.length; h++) {
      var root = interactiveRoots[h];
      var want = root === hoveredRoot && !readerOpen ? 1 : 0;
      root.userData.lift += (want - root.userData.lift) * Math.min(1, dt * 10);
      root.position.y = root.userData.baseY + root.userData.lift * 0.14;
    }

    orbitYaw += (targetYaw - orbitYaw) * Math.min(1, dt * 6);
    orbitPitch += (targetPitch - orbitPitch) * Math.min(1, dt * 6);
    var px = isDragging ? 0 : pointerNdc.x * 0.035;
    var py = isDragging ? 0 : pointerNdc.y * 0.02;
    var yaw = orbitYaw + px;
    var elev = Math.max(0.3, Math.min(1.2, camRig.elev + orbitPitch + py));
    var wideRead = readerOpen && activeChapter === 0 && window.innerWidth > 900;
    var shiftX = wideRead ? 1.55 : 0;
    var wantZoom = 1;
    readZoom += (wantZoom - readZoom) * Math.min(1, dt * 5);
    var effDist = camRig.dist * readZoom;
    lookTarget.x += (shiftX - lookTarget.x) * Math.min(1, dt * 5);
    lookTarget.y = camRig.lookY;
    lookTarget.z = 0.6;
    camera.position.set(
      lookTarget.x + Math.sin(yaw) * Math.cos(elev) * effDist,
      lookTarget.y + Math.sin(elev) * effDist,
      lookTarget.z + Math.cos(yaw) * Math.cos(elev) * effDist
    );
    camera.lookAt(lookTarget);

    if (pinEl) {
      var settled = frac <= 0.004 && Math.abs(targetPos - pagePos) < 0.01;
      var showPin = settled && !readerOpen && !isDragging && anchors[activeChapter];
      if (showPin) {
        tmpV.copy(anchors[activeChapter]);
        spreads[activeChapter].localToWorld(tmpV);
        tmpV.project(camera);
        var sx = (tmpV.x * 0.5 + 0.5) * window.innerWidth;
        var sy = (-tmpV.y * 0.5 + 0.5) * window.innerHeight;
        pinEl.style.transform = "translate(" + sx.toFixed(1) + "px," + (sy - 10).toFixed(1) + "px) translate(-50%, -100%) rotate(-2deg)";
      }
      pinEl.classList.toggle("is-visible", !!showPin);
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", function () {
    frameCamera();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.POPUP_BOOK = {
    goTo: goToPage,
    openReader: openReader,
    closeReader: closeReader,
    resetView: function () { targetYaw = 0; targetPitch = 0; },
    refreshLang: function () { updateUI(activeChapter); }
  };
})();
