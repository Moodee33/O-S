/* MOODEE — reactive engine.
   Starfield that dodges your cursor, an alien that watches you,
   cards that lean in, a player that paints its own sound. */
(function () {
  "use strict";

  var data = window.PORTFOLIO_DATA || { work: [], beats: [], profile: {} };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- toast ---------------- */
  var toastEl = $("#toast"), toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 3200);
  }

  /* ---------------- header / nav / progress ---------------- */
  var header = $("#siteHeader"), progress = $("#scrollProgress");
  var nav = $("#siteNav"), navToggle = $("#navToggle");
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* active nav link */
  var navLinks = $$(".site-nav a[href^='#']");
  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var id = e.target.id;
      navLinks.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
      });
    });
  }, { rootMargin: "-38% 0px -55% 0px" });
  ["work", "beats", "craft", "about", "contact"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* ---------------- reveal on scroll ---------------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  function watchReveals(scope) {
    $$(".reveal:not(.is-in)", scope).forEach(function (el) { revealObserver.observe(el); });
  }
  watchReveals(document);

  /* count-up hero stats */
  $$("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduced) { el.textContent = target; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1100, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 350);
  });

  /* ---------------- cursor glow + alien eyes + parallax ---------------- */
  var glow = $("#cursorGlow"), pupils = $("#alienPupils"), stage = $("#heroStage");
  var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 3, tx: 0, ty: 0, seen: false };
  mouse.tx = mouse.x; mouse.ty = mouse.y;

  if (finePointer) {
    document.body.classList.add("has-pointer");
    window.addEventListener("pointermove", function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
      if (stage) {
        var r = stage.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          var px = (e.clientX / window.innerWidth - 0.5) * 2;
          var py = (e.clientY / window.innerHeight - 0.5) * 2;
          stage.style.setProperty("--px", px.toFixed(3));
          stage.style.setProperty("--py", py.toFixed(3));
        }
      }
      if (pupils) {
        var alien = $("#heroAlien");
        if (alien) {
          var a = alien.getBoundingClientRect();
          var cx = a.left + a.width / 2, cy = a.top + a.height * 0.44;
          var dx = e.clientX - cx, dy = e.clientY - cy;
          var dist = Math.hypot(dx, dy) || 1;
          var reach = Math.min(dist / 16, 10);
          pupils.setAttribute("transform",
            "translate(" + (dx / dist * reach).toFixed(2) + " " + (dy / dist * reach * 0.75).toFixed(2) + ")");
        }
      }
    }, { passive: true });

    (function glowLoop() {
      mouse.tx += (mouse.x - mouse.tx) * 0.08;
      mouse.ty += (mouse.y - mouse.ty) * 0.08;
      if (glow) glow.style.transform =
        "translate(" + (mouse.tx - 260) + "px," + (mouse.ty - 260) + "px)";
      requestAnimationFrame(glowLoop);
    })();
  }

  /* alien click = excitement */
  [$("#heroAlien"), $(".contact-alien")].forEach(function (el) {
    if (!el) return;
    el.addEventListener("click", function () {
      el.classList.remove("is-excited");
      void el.offsetWidth;
      el.classList.add("is-excited");
      burst(window.innerWidth / 2, el.getBoundingClientRect().top + 90);
      toast("👽 He likes you. Most visitors just scroll.");
    });
  });

  /* ---------------- starfield canvas ---------------- */
  var canvas = $("#stars"), ctx = canvas && canvas.getContext("2d");
  var stars = [], meteors = [], sparks = [], W = 0, H = 0, running = true;

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(190, Math.floor(W * H / 9500));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.7 + 0.3,
        vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12,
        tw: Math.random() * Math.PI * 2,
        hue: [265, 145, 195, 0][Math.floor(Math.random() * 4)]
      });
    }
  }

  function burst(x, y) {
    if (reduced) return;
    for (var i = 0; i < 42; i++) {
      var ang = Math.random() * Math.PI * 2, sp = Math.random() * 4.6 + 1;
      sparks.push({
        x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.2,
        life: 1, hue: Math.random() > 0.45 ? 145 : 265
      });
    }
  }
  window.addEventListener("pointerdown", function (e) {
    if (e.target.closest("a,button,input,select,textarea")) return;
    burst(e.clientX, e.clientY);
  }, { passive: true });

  function drawStars(t) {
    if (!ctx || !running) { requestAnimationFrame(drawStars); return; }
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.x += s.vx; s.y += s.vy;
      if (s.x < -4) s.x = W + 4; if (s.x > W + 4) s.x = -4;
      if (s.y < -4) s.y = H + 4; if (s.y > H + 4) s.y = -4;

      /* stars shy away from the cursor, then drift home */
      if (mouse.seen && finePointer) {
        var dx = s.x - mouse.tx, dy = s.y - mouse.ty;
        var d2 = dx * dx + dy * dy;
        if (d2 < 14400 && d2 > 1) {
          var d = Math.sqrt(d2), f = (120 - d) / 120 * 1.5;
          s.x += dx / d * f; s.y += dy / d * f;
        }
      }
      var alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.0011 + s.tw));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.hue === 0
        ? "rgba(255,255,255," + alpha + ")"
        : "hsla(" + s.hue + ",95%,78%," + alpha + ")";
      ctx.shadowBlur = s.r > 1.5 ? 9 : 0;
      ctx.shadowColor = s.hue === 145 ? "#39ff88" : "#8b5cf6";
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    /* occasional meteor */
    if (!reduced && Math.random() < 0.004 && meteors.length < 2) {
      meteors.push({ x: Math.random() * W * 0.7 + W * 0.2, y: -20, vx: -(5 + Math.random() * 4), vy: 6 + Math.random() * 3, life: 1 });
    }
    meteors = meteors.filter(function (m) { return m.life > 0 && m.y < H + 60; });
    meteors.forEach(function (m) {
      m.x += m.vx; m.y += m.vy; m.life -= 0.012;
      var grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 16, m.y - m.vy * 16);
      grad.addColorStop(0, "rgba(201,255,224," + (0.9 * m.life) + ")");
      grad.addColorStop(1, "rgba(57,255,136,0)");
      ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 16, m.y - m.vy * 16); ctx.stroke();
    });

    sparks = sparks.filter(function (p) { return p.life > 0; });
    sparks.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.055; p.vx *= 0.985; p.life -= 0.018;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2 * p.life + 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "hsla(" + p.hue + ",100%,72%," + Math.max(p.life, 0) + ")";
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.hue === 145 ? "#39ff88" : "#8b5cf6";
      ctx.fill(); ctx.shadowBlur = 0;
    });

    requestAnimationFrame(drawStars);
  }
  if (canvas && ctx) {
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    document.addEventListener("visibilitychange", function () { running = !document.hidden; });
    requestAnimationFrame(drawStars);
  }

  /* ---------------- tilt + magnetic ---------------- */
  function attachTilt(el) {
    if (!finePointer || reduced || el.dataset.tiltBound) return;
    el.dataset.tiltBound = "1";
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", ((px - 0.5) * 9).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", function () {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  }
  function attachAllTilt(scope) { $$(".tilt", scope).forEach(attachTilt); }
  attachAllTilt(document);

  if (finePointer && !reduced) {
    $$(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.22 + "px," + y * 0.28 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------------- work archive ---------------- */
  var grid = $("#workGrid"), empty = $("#workEmpty");
  var searchInput = $("#workSearch"), sortSelect = $("#workSort");
  var state = { filter: "all", query: "", sort: "featured" };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function workCard(item, index) {
    var isVideo = item.type === "video";
    var media = isVideo
      ? '<img src="' + esc(item.poster) + '" alt="" loading="lazy">' +
        '<video muted loop playsinline preload="none" poster="' + esc(item.poster) +
        '" src="' + esc(item.src) + '"></video>'
      : '<img src="' + esc(item.src) + '" alt="' + esc(item.title) + '" loading="lazy">';
    var tags = (item.tags || []).slice(0, 4).map(function (t) {
      return "<li>" + esc(t) + "</li>";
    }).join("");
    return '' +
      '<button type="button" class="work-card tilt reveal' + (item.featured ? " is-featured" : "") + '"' +
      ' data-id="' + esc(item.id) + '" style="--hue:' + (item.hue || 265) +
      ';transition-delay:' + Math.min(index * 70, 350) + 'ms"' +
      ' aria-label="Open ' + esc(item.title) + '">' +
        '<span class="work-media">' + media +
          '<span class="work-shade"></span>' +
          '<span class="work-badge">' + (item.featured ? "★ Featured" : (isVideo ? "Film" : "Concept")) + "</span>" +
          '<span class="work-play" aria-hidden="true">' + (isVideo ? "▶" : "⤢") + "</span>" +
        "</span>" +
        '<span class="work-meta">' +
          "<small>" + esc(item.category) + "</small>" +
          "<h3>" + esc(item.title) + "</h3>" +
          "<p>" + esc(item.description) + "</p>" +
          '<ul class="work-tags">' + tags + "</ul>" +
        "</span>" +
      "</button>";
  }

  function renderWork() {
    if (!grid) return;
    var q = state.query.trim().toLowerCase();
    var items = data.work.filter(function (item) {
      if (state.filter !== "all" && item.type !== state.filter) return false;
      if (!q) return true;
      var hay = (item.title + " " + item.category + " " + item.description + " " +
        (item.tags || []).join(" ")).toLowerCase();
      return q.split(/\s+/).every(function (word) { return hay.indexOf(word) !== -1; });
    });
    items.sort(function (a, b) {
      if (state.sort === "title") return a.title.localeCompare(b.title);
      if (state.sort === "type") {
        if (a.type !== b.type) return a.type === "video" ? -1 : 1;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });

    grid.innerHTML = items.map(workCard).join("");
    if (empty) empty.hidden = items.length > 0;
    grid.style.display = items.length ? "" : "none";

    $$(".work-card", grid).forEach(function (card) {
      var item = data.work.filter(function (w) { return w.id === card.dataset.id; })[0];
      var video = $("video", card);
      if (video && finePointer && !reduced) {
        card.addEventListener("pointerenter", function () {
          card.classList.add("is-playing");
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        });
        card.addEventListener("pointerleave", function () {
          card.classList.remove("is-playing");
          video.pause();
        });
      }
      card.addEventListener("click", function () { if (item) openLightbox(item); });
    });
    attachAllTilt(grid);
    watchReveals(grid);
    /* cards already on screen should not wait for a scroll nudge */
    requestAnimationFrame(function () {
      $$(".work-card.reveal", grid).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add("is-in");
      });
    });
  }

  $$(".pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      $$(".pill").forEach(function (p) { p.classList.remove("is-active"); });
      pill.classList.add("is-active");
      state.filter = pill.dataset.filter;
      renderWork();
    });
  });
  if (searchInput) searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    renderWork();
  });
  if (sortSelect) sortSelect.addEventListener("change", function () {
    state.sort = sortSelect.value;
    renderWork();
  });
  var resetBtn = $("#workReset");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    state = { filter: "all", query: "", sort: "featured" };
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "featured";
    $$(".pill").forEach(function (p) {
      p.classList.toggle("is-active", p.dataset.filter === "all");
    });
    renderWork();
  });
  renderWork();

  /* ---------------- lightbox ---------------- */
  var lightbox = $("#lightbox"), lbMedia = $("#lightboxMedia");
  var lbTitle = $("#lightboxTitle"), lbDesc = $("#lightboxDesc"), lbCat = $("#lightboxCategory");
  var lastFocus = null;

  function openLightbox(item) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    lbMedia.innerHTML = item.type === "video"
      ? '<video controls autoplay playsinline poster="' + esc(item.poster) +
        '" src="' + esc(item.src) + '"></video>'
      : '<img src="' + esc(item.src) + '" alt="' + esc(item.title) + '">';
    lbTitle.textContent = item.title;
    lbDesc.textContent = item.description;
    lbCat.textContent = item.category;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    var close = $("#lightboxClose");
    if (close) close.focus();
    var v = $("video", lbMedia);
    if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    var v = $("video", lbMedia);
    if (v) v.pause();
    lbMedia.innerHTML = "";
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (lightbox) {
    $$("[data-close]", lightbox).forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
    var closeBtn = $("#lightboxClose");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }
  var heroFilm = $("#heroFilm");
  if (heroFilm) heroFilm.addEventListener("click", function () {
    var featured = data.work.filter(function (w) { return w.featured; })[0] || data.work[0];
    if (featured) openLightbox(featured);
  });

  /* ---------------- beat player ---------------- */
  var audio = $("#audioPlayer"), player = $("#player"), playlistEl = $("#playlist");
  var playBtn = $("#playPause"), playIcon = $("#playIcon");
  var seek = $("#seekBar"), volume = $("#volumeBar");
  var curEl = $("#currentTime"), durEl = $("#duration");
  var titleEl = $("#nowTitle"), styleEl = $("#nowStyle"), descEl = $("#nowDesc"), coverEl = $("#discCover");
  var current = 0, audioCtx = null, analyser = null, freqData = null;

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function setRangeFill(input) {
    if (!input) return;
    var min = parseFloat(input.min || 0), max = parseFloat(input.max || 100);
    var pct = max > min ? ((parseFloat(input.value) - min) / (max - min)) * 100 : 0;
    input.style.setProperty("--fill", pct + "%");
  }

  function renderPlaylist() {
    if (!playlistEl) return;
    playlistEl.innerHTML = data.beats.map(function (beat, i) {
      return "<li><button type='button' class='track-btn" + (i === current ? " is-active" : "") +
        "' data-index='" + i + "'>" +
        "<span class='track-num'>" + (i + 1 < 10 ? "0" : "") + (i + 1) + "</span>" +
        "<img src='" + esc(beat.cover) + "' alt='' loading='lazy'>" +
        "<span><strong>" + esc(beat.title) + "</strong><small>" + esc(beat.style) + "</small></span>" +
        "<span class='track-state'>" + (i === current ? (audio && !audio.paused ? "▶ Playing" : "Loaded") : "Preview") + "</span>" +
        "</button></li>";
    }).join("");
    $$(".track-btn", playlistEl).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.dataset.index, 10);
        if (i === current && audio.src) togglePlay();
        else loadTrack(i, true);
      });
    });
  }

  function loadTrack(i, autoplay) {
    if (!data.beats.length || !audio) return;
    current = (i + data.beats.length) % data.beats.length;
    var beat = data.beats[current];
    audio.src = beat.src;
    if (titleEl) titleEl.textContent = beat.title;
    if (styleEl) styleEl.textContent = beat.style;
    if (descEl) descEl.textContent = beat.description;
    if (coverEl) { coverEl.src = beat.cover; coverEl.alt = beat.title + " cover art"; }
    if (seek) { seek.value = 0; setRangeFill(seek); }
    if (curEl) curEl.textContent = "0:00";
    renderPlaylist();
    if (autoplay) playAudio();
  }

  function ensureAnalyser() {
    if (analyser || !audio) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      var source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
    } catch (err) { analyser = null; }
  }

  function playAudio() {
    if (!audio) return;
    if (!audio.src) loadTrack(current, false);
    ensureAnalyser();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    var p = audio.play();
    if (p && p.catch) p.catch(function () { toast("Tap play once more — the browser wants permission."); });
  }
  function togglePlay() {
    if (!audio) return;
    if (audio.paused) playAudio(); else audio.pause();
  }

  if (audio) {
    audio.volume = volume ? parseFloat(volume.value) : 0.9;
    audio.addEventListener("play", function () {
      if (playIcon) playIcon.textContent = "⏸";
      if (player) player.classList.add("is-playing");
      renderPlaylist();
    });
    audio.addEventListener("pause", function () {
      if (playIcon) playIcon.textContent = "▶";
      if (player) player.classList.remove("is-playing");
      renderPlaylist();
    });
    audio.addEventListener("loadedmetadata", function () {
      if (durEl) durEl.textContent = fmt(audio.duration);
    });
    audio.addEventListener("timeupdate", function () {
      if (curEl) curEl.textContent = fmt(audio.currentTime);
      if (seek && audio.duration) {
        seek.value = (audio.currentTime / audio.duration) * 100;
        setRangeFill(seek);
      }
    });
    audio.addEventListener("ended", function () { loadTrack(current + 1, true); });
  }
  if (playBtn) playBtn.addEventListener("click", togglePlay);
  var nextBtn = $("#nextTrack"), prevBtn = $("#prevTrack");
  if (nextBtn) nextBtn.addEventListener("click", function () { loadTrack(current + 1, true); });
  if (prevBtn) prevBtn.addEventListener("click", function () {
    if (audio && audio.currentTime > 4) { audio.currentTime = 0; return; }
    loadTrack(current - 1, true);
  });
  if (seek) seek.addEventListener("input", function () {
    setRangeFill(seek);
    if (audio && audio.duration) audio.currentTime = (parseFloat(seek.value) / 100) * audio.duration;
  });
  if (volume) {
    setRangeFill(volume);
    volume.addEventListener("input", function () {
      setRangeFill(volume);
      if (audio) audio.volume = parseFloat(volume.value);
    });
  }
  var heroPlay = $("#heroPlayBeat");
  if (heroPlay) heroPlay.addEventListener("click", function () {
    var beats = $("#beats");
    if (beats) beats.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    playAudio();
  });
  loadTrack(0, false);

  /* visualizer: real frequencies when available, dreamy bars when idle */
  var viz = $("#visualizer"), vctx = viz && viz.getContext("2d");
  function drawViz(t) {
    if (!vctx) return;
    var w = viz.width, h = viz.height, bars = 42, gap = 4;
    var bw = (w - gap * (bars - 1)) / bars;
    vctx.clearRect(0, 0, w, h);
    var playing = audio && !audio.paused;
    if (analyser && playing) analyser.getByteFrequencyData(freqData);
    for (var i = 0; i < bars; i++) {
      var v;
      if (analyser && playing && freqData) {
        var idx = Math.floor(Math.pow(i / bars, 1.35) * freqData.length * 0.82);
        v = freqData[idx] / 255;
      } else {
        v = 0.16 + 0.13 * Math.abs(Math.sin(t * 0.0016 + i * 0.55)) *
            Math.abs(Math.sin(t * 0.0007 + i * 0.21));
      }
      var bh = Math.max(4, v * (h - 8));
      var x = i * (bw + gap), y = h - bh;
      var grad = vctx.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, "#7c3aed");
      grad.addColorStop(0.62, "#39ff88");
      grad.addColorStop(1, "#38e1ff");
      vctx.fillStyle = grad;
      vctx.shadowBlur = playing ? 13 : 5;
      vctx.shadowColor = "rgba(57,255,136,.75)";
      vctx.beginPath();
      if (vctx.roundRect) vctx.roundRect(x, y, bw, bh, 4);
      else vctx.rect(x, y, bw, bh);
      vctx.fill();
    }
    vctx.shadowBlur = 0;
    requestAnimationFrame(drawViz);
  }
  if (viz && vctx) requestAnimationFrame(drawViz);

  /* ---------------- contact ---------------- */
  var form = $("#contactForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var name = (fd.get("name") || "").toString().trim();
    var kind = (fd.get("kind") || "").toString();
    var message = (fd.get("message") || "").toString().trim();
    var subject = kind + (name ? " — from " + name : "");
    var body = "Hello Muhammad,\n\n" + (message || "I saw your portfolio and I have an idea.") +
      "\n\n— " + (name || "A visitor from the portfolio");
    window.location.href = "mailto:" + (data.profile.email || "muhammadgmaina@gmail.com") +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    toast("Opening your email app — transmission ready 👽");
  });

  var copyBtn = $("#copyEmail");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var email = data.profile.email || "muhammadgmaina@gmail.com";
    function done() {
      var state = $("#copyState");
      if (state) state.textContent = "Copied ✓";
      toast("Email copied: " + email);
      setTimeout(function () { if (state) state.textContent = "Copy ⧉"; }, 2600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done).catch(function () { toast(email); });
    } else {
      var ta = document.createElement("textarea");
      ta.value = email; document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); }
      catch (err) { toast(email); }
      ta.remove();
    }
  });

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
