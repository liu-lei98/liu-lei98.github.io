/* ============================================================================
 * Field Diary / Notebook Flip Engine for Secondary Pages
 * Unified with the 3D Pop-Up Book homepage (The Folded Atlas aesthetic)
 * ============================================================================ */
(function () {
  var diaryStage = document.getElementById("diary-stage");
  var deskStage = document.getElementById("desk-stage");
  if (!diaryStage && !deskStage) return;

  var tocBtn = document.getElementById("diary-toc-btn");
  var tocPopover = document.getElementById("diary-toc-popover");
  var tocClose = document.getElementById("diary-toc-close");
  var langBtn = document.getElementById("diary-lang-btn");

  function getLang() {
    try { return localStorage.getItem("lei_lang") === "en" ? "en" : "zh"; } catch (e) { return "zh"; }
  }

  function applyLang() {
    var l = getLang();
    var attr = l === "en" ? "data-diary-en" : "data-diary-zh";
    var nodes = document.querySelectorAll("[" + attr + "]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute("data-copied") === "1") continue;
      var val = nodes[i].getAttribute(attr);
      if (val != null) nodes[i].textContent = val;
    }
    if (langBtn) langBtn.textContent = l === "en" ? "中文" : "EN";
  }

  if (tocBtn && tocPopover) {
    tocBtn.addEventListener("click", function () {
      var willOpen = tocPopover.hidden;
      tocPopover.hidden = !willOpen;
      tocBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  }
  if (tocClose && tocPopover) {
    tocClose.addEventListener("click", function () {
      tocPopover.hidden = true;
      if (tocBtn) tocBtn.setAttribute("aria-expanded", "false");
    });
  }
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      var next = getLang() === "en" ? "zh" : "en";
      try { localStorage.setItem("lei_lang", next); } catch (e) {}
      applyLang();
    });
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-diary-copy]");
    if (!btn || !navigator.clipboard || !navigator.clipboard.writeText) return;
    var text = btn.getAttribute("data-diary-copy");
    if (!text) return;
    navigator.clipboard.writeText(text).then(function () {
      btn.setAttribute("data-copied", "1");
      btn.textContent = getLang() === "en" ? "Copied ✓" : "已复制 ✓";
      setTimeout(function () {
        btn.removeAttribute("data-copied");
        applyLang();
      }, 1600);
    });
  });

  function refreshDiaryCitations() {
    var citeNodes = document.querySelectorAll("[data-diary-doi]");
    if (!citeNodes.length || !window.fetch) return;
    for (var i = 0; i < citeNodes.length; i++) {
      (function (el) {
        var doi = el.getAttribute("data-diary-doi");
        if (!doi) return;
        fetch("https://api.openalex.org/works/https://doi.org/" + encodeURIComponent(doi))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (d && typeof d.cited_by_count === "number") {
              el.textContent = "CITED " + d.cited_by_count;
            }
          })
          .catch(function () {});
      })(citeNodes[i]);
    }
  }

  // Non-diary desk pages (About Me Dossier & Contact Letter) finish here
  if (!diaryStage) {
    applyLang();
    refreshDiaryCitations();
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && tocPopover && !tocPopover.hidden) {
        tocPopover.hidden = true;
        if (tocBtn) tocBtn.setAttribute("aria-expanded", "false");
      }
    });
    return;
  }

  var leftSlot = document.getElementById("diary-left-slot");
  var rightSlot = document.getElementById("diary-right-slot");
  var leftNumEl = document.getElementById("diary-left-num");
  var rightNumEl = document.getElementById("diary-right-num");
  var prevBtn = document.getElementById("diary-prev-btn");
  var nextBtn = document.getElementById("diary-next-btn");
  var cornerPrev = document.getElementById("diary-corner-prev");
  var cornerNext = document.getElementById("diary-corner-next");
  var pagerNumEl = document.getElementById("diary-pager-num");
  var sliderEl = document.getElementById("diary-slider");
  var ticksEl = document.getElementById("diary-ticks");
  var turnLeaf = document.getElementById("diary-turn-leaf");
  var soundBtn = document.getElementById("diary-sound-btn");

  var soundOn = true;
  var audioCtx = null;

  function playPaperRustle() {
    if (!soundOn) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var dur = 0.2;
      var len = Math.floor(audioCtx.sampleRate * dur);
      var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.14;
      }
      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      var filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1150, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(620, audioCtx.currentTime + dur);
      filter.Q.value = 1.2;
      var gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start();
    } catch (e) {}
  }

  // ---------- Collect or Auto-Paginate Diary Sheets ----------
  var sheets = [];

  function createSheetDiv(cls) {
    var d = document.createElement("div");
    d.className = "diary-sheet-content" + (cls ? " " + cls : "");
    return d;
  }

  function buildSheetsFromPostSource(postSource) {
    var coverImgSrc = "";
    var coverTmpl = document.getElementById("diary-post-cover-sheet");
    if (coverTmpl) {
      var coverEl = createSheetDiv("diary-entry-cover");
      while (coverTmpl.firstChild) coverEl.appendChild(coverTmpl.firstChild);
      var covImg = coverEl.querySelector(".diary-cover-photo img");
      if (covImg) coverImgSrc = covImg.getAttribute("src") || "";
      sheets.push(coverEl);
    }

    var bodySource = postSource.querySelector(".diary-post-body-raw");
    if (bodySource) {
      // Gather meaningful visual blocks (ignore script/style/audio/modal/button)
      var rawChildren = Array.prototype.slice.call(bodySource.children);
      var blocks = [];
      for (var i = 0; i < rawChildren.length; i++) {
        var el = rawChildren[i];
        var tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "AUDIO" || tag === "BUTTON") continue;
        if (el.classList.contains("modal")) continue;
        if (el.textContent.trim() === "" && !el.querySelector("img, video, iframe")) continue;
        if (blocks.length === 0 && coverImgSrc && el.classList.contains("blog-photo-block")) {
          var firstImg = el.querySelector("img");
          if (firstImg && firstImg.getAttribute("src") === coverImgSrc) {
            var cap = el.querySelector(".photo-caption");
            var covFig = sheets[0] && sheets[0].querySelector(".diary-cover-photo");
            if (cap && covFig && cap.textContent.trim()) {
              var fc = document.createElement("figcaption");
              fc.className = "photo-caption";
              fc.style.cssText = "margin:8px 4px 0;font-size:12.5px;color:#3d4d5e;text-align:center;";
              fc.textContent = cap.textContent.trim();
              covFig.appendChild(fc);
            }
            continue;
          }
        }
        blocks.push(el);
      }

      // Pack blocks by measuring them inside the real (still empty) left page
      var capacity = leftSlot ? leftSlot.clientHeight - 8 : 0;
      var measuring = capacity > 120;

      function startSheet() {
        var sh = createSheetDiv();
        if (measuring) {
          sh.style.minHeight = "0";
          leftSlot.appendChild(sh);
        }
        return sh;
      }

      function closeSheet(sh) {
        sh.style.minHeight = "";
        if (sh.parentNode) sh.parentNode.removeChild(sh);
        sheets.push(sh);
      }

      var currentSheet = startSheet();
      var weight = 0;
      for (var b = 0; b < blocks.length; b++) {
        var blk = blocks[b];
        if (measuring) {
          currentSheet.appendChild(blk);
          if (currentSheet.childNodes.length > 1 && currentSheet.offsetHeight > capacity) {
            currentSheet.removeChild(blk);
            closeSheet(currentSheet);
            currentSheet = startSheet();
            currentSheet.appendChild(blk);
          }
          continue;
        }
        var hasImg = !!blk.querySelector("img");
        var isChat = blk.classList.contains("chat-container");
        var w = hasImg ? 1.6 : (isChat ? 0.55 : 0.7);
        if (weight > 0 && weight + w > 3.3) {
          closeSheet(currentSheet);
          currentSheet = startSheet();
          weight = 0;
        }
        currentSheet.appendChild(blk);
        weight += w;
      }
      if (currentSheet.childNodes.length > 0) {
        closeSheet(currentSheet);
      } else if (currentSheet.parentNode) {
        currentSheet.parentNode.removeChild(currentSheet);
      }
    }

    var endTmpl = document.getElementById("diary-post-end-sheet");
    if (endTmpl) {
      var endEl = createSheetDiv();
      while (endTmpl.firstChild) endEl.appendChild(endTmpl.firstChild);
      sheets.push(endEl);
    }
  }

  var preAuthored = document.querySelectorAll(".diary-source > .diary-sheet");
  if (preAuthored.length > 0) {
    for (var s = 0; s < preAuthored.length; s++) {
      var wrap = createSheetDiv();
      while (preAuthored[s].firstChild) wrap.appendChild(preAuthored[s].firstChild);
      sheets.push(wrap);
    }
  } else {
    var postSource = document.getElementById("diary-post-source");
    if (postSource) buildSheetsFromPostSource(postSource);
  }

  // Ensure at least 2 sheets for a clean open spread
  if (sheets.length === 0) {
    var empty = createSheetDiv();
    empty.innerHTML = '<p class="diary-kicker">DIARY</p><h1 class="diary-h1">空白页</h1>';
    sheets.push(empty);
  }

  // ---------- Spread Layout & 3D Flip State ----------
  var currentSpread = 0;
  var isFlipping = false;

  function isSingleMode() {
    return window.innerWidth <= 860;
  }

  function totalSpreads() {
    return isSingleMode() ? sheets.length : Math.max(1, Math.ceil(sheets.length / 2));
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function rebuildTicks() {
    if (!ticksEl || !sliderEl) return;
    var count = totalSpreads();
    sliderEl.max = String(Math.max(0, count - 1));
    sliderEl.value = String(Math.min(currentSpread, count - 1));
    ticksEl.textContent = "";
    for (var i = 0; i < count; i++) {
      ticksEl.appendChild(document.createElement("i"));
    }
  }

  function renderSpread(idx) {
    var single = isSingleMode();
    var count = totalSpreads();
    currentSpread = Math.max(0, Math.min(count - 1, idx));

    if (leftSlot) {
      leftSlot.textContent = "";
      leftSlot.scrollTop = 0;
      var leftIdx = single ? currentSpread : currentSpread * 2;
      if (sheets[leftIdx]) leftSlot.appendChild(sheets[leftIdx]);
      if (leftNumEl) leftNumEl.textContent = pad2(leftIdx + 1);
    }

    if (rightSlot) {
      rightSlot.textContent = "";
      rightSlot.scrollTop = 0;
      if (!single) {
        var rightIdx = currentSpread * 2 + 1;
        if (sheets[rightIdx]) {
          rightSlot.appendChild(sheets[rightIdx]);
        } else {
          var blank = document.createElement("div");
          blank.className = "diary-blank-note";
          blank.innerHTML = '<p class="diary-kicker">END OF ENTRY</p><p class="diary-lead" style="opacity:.62">此页留白，待下一段旅程补记。</p>';
          rightSlot.appendChild(blank);
        }
        if (rightNumEl) rightNumEl.textContent = pad2(rightIdx + 1);
      }
    }

    var totalPages = single ? sheets.length : Math.max(2, Math.ceil(sheets.length / 2) * 2);
    if (pagerNumEl) {
      if (single) {
        pagerNumEl.textContent = pad2(currentSpread + 1) + " / " + pad2(totalPages);
      } else {
        var p1 = currentSpread * 2 + 1;
        var p2 = p1 + 1;
        pagerNumEl.textContent = pad2(p1) + "–" + pad2(p2) + " / " + pad2(totalPages);
      }
    }

    if (sliderEl) sliderEl.value = String(currentSpread);
    var atStart = currentSpread <= 0;
    var atEnd = currentSpread >= count - 1;
    if (prevBtn) prevBtn.disabled = atStart;
    if (nextBtn) nextBtn.disabled = atEnd;
    if (cornerPrev) cornerPrev.disabled = atStart;
    if (cornerNext) cornerNext.disabled = atEnd;

    applyLang();
  }

  var leftPageEl = document.getElementById("diary-page-left");
  var rightPageEl = document.getElementById("diary-page-right");
  var turnFront = turnLeaf ? turnLeaf.querySelector(".diary-turn-front") : null;
  var turnBack = turnLeaf ? turnLeaf.querySelector(".diary-turn-back") : null;
  var FLIP_MS = 780;

  function snapshotPage(pageEl) {
    var c = pageEl.cloneNode(true);
    c.removeAttribute("id");
    var withIds = c.querySelectorAll("[id]");
    for (var i = 0; i < withIds.length; i++) withIds[i].removeAttribute("id");
    var corners = c.querySelectorAll(".diary-corner");
    for (var k = 0; k < corners.length; k++) corners[k].parentNode.removeChild(corners[k]);
    var inner = c.querySelector(".diary-page-inner");
    var srcInner = pageEl.querySelector(".diary-page-inner");
    if (inner && srcInner) inner.scrollTop = srcInner.scrollTop;
    return c;
  }

  function makeLayer(cls, child) {
    var d = document.createElement("div");
    d.className = cls;
    if (child) d.appendChild(child);
    return d;
  }

  function flipTo(nextIdx) {
    var count = totalSpreads();
    var target = Math.max(0, Math.min(count - 1, nextIdx));
    if (target === currentSpread || isFlipping) return;
    var dir = target > currentSpread ? "next" : "prev";

    playPaperRustle();
    if (!turnLeaf || !turnFront || !turnBack || !spreadEl || !leftPageEl) {
      renderSpread(target);
      return;
    }

    isFlipping = true;
    var single = isSingleMode();
    var layers = [];

    if (single) {
      // Single page: the old page lifts away from the left edge, revealing the new one
      turnFront.appendChild(snapshotPage(leftPageEl));
      renderSpread(target);
    } else if (dir === "next") {
      turnFront.appendChild(snapshotPage(rightPageEl));
      var holdLeft = makeLayer("diary-page-hold is-left", snapshotPage(leftPageEl));
      renderSpread(target);
      turnBack.appendChild(snapshotPage(leftPageEl));
      layers.push(holdLeft);
      layers.push(makeLayer("diary-cast-shadow is-right is-early"));
      layers.push(makeLayer("diary-cast-shadow is-left is-on"));
    } else {
      turnFront.appendChild(snapshotPage(leftPageEl));
      var holdRight = makeLayer("diary-page-hold is-right", snapshotPage(rightPageEl));
      renderSpread(target);
      turnBack.appendChild(snapshotPage(rightPageEl));
      layers.push(holdRight);
      layers.push(makeLayer("diary-cast-shadow is-left is-early"));
      layers.push(makeLayer("diary-cast-shadow is-right is-on"));
    }

    for (var i = 0; i < layers.length; i++) spreadEl.insertBefore(layers[i], turnLeaf);

    turnLeaf.classList.remove("is-turning-next", "is-turning-prev");
    void turnLeaf.offsetWidth;
    turnLeaf.classList.add(single || dir === "next" ? "is-turning-next" : "is-turning-prev");

    // The held page disappears once the leaf has passed the spine and covers it
    if (!single) {
      setTimeout(function () {
        if (layers[0] && layers[0].parentNode) layers[0].style.visibility = "hidden";
      }, FLIP_MS * 0.98);
    }

    setTimeout(function () {
      turnLeaf.classList.remove("is-turning-next", "is-turning-prev");
      turnFront.textContent = "";
      turnBack.textContent = "";
      for (var j = 0; j < layers.length; j++) {
        if (layers[j].parentNode) layers[j].parentNode.removeChild(layers[j]);
      }
      isFlipping = false;
      if (sliderEl) sliderEl.value = String(currentSpread);
    }, FLIP_MS + 20);
  }

  // ---------- Controls ----------
  if (prevBtn) prevBtn.addEventListener("click", function () { flipTo(currentSpread - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { flipTo(currentSpread + 1); });
  if (cornerPrev) cornerPrev.addEventListener("click", function () { flipTo(currentSpread - 1); });
  if (cornerNext) cornerNext.addEventListener("click", function () { flipTo(currentSpread + 1); });

  if (sliderEl) {
    sliderEl.addEventListener("input", function () {
      var val = parseInt(sliderEl.value, 10) || 0;
      if (val !== currentSpread) flipTo(val);
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      if (soundOn) playPaperRustle();
    });
  }

  window.addEventListener("keydown", function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target !== sliderEl) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") flipTo(currentSpread + 1);
    else if (e.key === "ArrowLeft" || e.key === "PageUp") flipTo(currentSpread - 1);
    else if (e.key === "Escape" && tocPopover && !tocPopover.hidden) {
      tocPopover.hidden = true;
      if (tocBtn) tocBtn.setAttribute("aria-expanded", "false");
    }
  });

  // Touch swipe to flip diary pages
  var touchStartX = null;
  var spreadEl = document.getElementById("diary-spread");
  if (spreadEl) {
    spreadEl.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    spreadEl.addEventListener("touchend", function (e) {
      if (touchStartX == null || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (dx < -48) flipTo(currentSpread + 1);
      else if (dx > 48) flipTo(currentSpread - 1);
    }, { passive: true });
  }

  var lastSingle = isSingleMode();
  window.addEventListener("resize", function () {
    var nowSingle = isSingleMode();
    if (nowSingle !== lastSingle) {
      var approxPage = lastSingle ? currentSpread : currentSpread * 2;
      lastSingle = nowSingle;
      currentSpread = nowSingle ? approxPage : Math.floor(approxPage / 2);
      rebuildTicks();
      renderSpread(currentSpread);
    }
  });

  // ---------- Photo Lightbox (replaces the posts' inline modals, which live in the hidden source) ----------
  var lightbox = document.createElement("div");
  lightbox.className = "diary-lightbox";
  lightbox.setAttribute("aria-hidden", "true");
  lightbox.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(lightbox);
  var lbImg = lightbox.querySelector("img");
  var lbCap = lightbox.querySelector("figcaption");

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("click", function (ev) {
    var img = ev.target.closest(".diary-page-inner img");
    if (!img || ev.target.closest("a")) return;
    ev.stopPropagation();
    ev.preventDefault();
    var block = img.closest(".blog-photo-block, .diary-cover-photo");
    var cap = block && block.querySelector(".photo-caption");
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || "";
    lbCap.textContent = cap ? cap.textContent.trim() : "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }, true);

  lightbox.addEventListener("click", closeLightbox);
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
  });

  // Surface the posts' music toggles, otherwise trapped in the hidden source
  var audioBtns = document.querySelectorAll(".diary-source .mute-btn, .diary-source .music-btn");
  for (var ab = 0; ab < audioBtns.length; ab++) {
    audioBtns[ab].classList.add("diary-floating-audio");
    document.body.appendChild(audioBtns[ab]);
  }

  rebuildTicks();
  renderSpread(0);
  refreshDiaryCitations();
})();
