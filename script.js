(() => {
  "use strict";

  const data = window.PORTFOLIO_DATA || {};
  const profile = data.profile || {};
  const realWork = Array.isArray(data.work) ? data.work : [];
  const realBeats = Array.isArray(data.beats) ? data.beats.map((beat) => ({ type: "beat", ...beat })) : [];
  const placeholders = Array.isArray(data.placeholders) ? data.placeholders : [];
  const hasRealSamples = realWork.length > 0 || realBeats.length > 0;
  const allWork = hasRealSamples ? [...realWork, ...realBeats] : placeholders;
  const playlist = hasRealSamples ? realBeats.filter((beat) => beat.src) : placeholders.filter((item) => item.type === "beat");

  const state = {
    filter: "all",
    search: "",
    sort: "featured",
    visibleWork: [],
    lightboxItems: [],
    lightboxIndex: 0,
    currentTrack: -1,
    toastTimer: null
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const elements = {
    year: $("#year"),
    navToggle: $("#navToggle"),
    siteNav: $("#siteNav"),
    themeToggle: $("#themeToggle"),
    workGrid: $("#workGrid"),
    emptyState: $("#emptyState"),
    workSearch: $("#workSearch"),
    workSort: $("#workSort"),
    resetWork: $("#resetWork"),
    audio: $("#audioPlayer"),
    trackList: $("#trackList"),
    nowPlaying: $("#nowPlaying"),
    nowPlayingStyle: $("#nowPlayingStyle"),
    playPause: $("#playPause"),
    prevTrack: $("#prevTrack"),
    nextTrack: $("#nextTrack"),
    seekBar: $("#seekBar"),
    volumeBar: $("#volumeBar"),
    currentTime: $("#currentTime"),
    duration: $("#duration"),
    disc: $("#disc"),
    playerNote: $("#playerNote"),
    contactForm: $("#contactForm"),
    copyEmail: $("#copyEmail"),
    lightbox: $("#lightbox"),
    lightboxBody: $("#lightboxBody"),
    lightboxTitle: $("#lightboxTitle"),
    lightboxCaption: $("#lightboxCaption"),
    lightboxClose: $("#lightboxClose"),
    lightboxPrev: $("#lightboxPrev"),
    lightboxNext: $("#lightboxNext"),
    toast: $("#toast"),
    scrollProgress: $("#scrollProgress"),
    heroVisual: $("#heroVisual")
  };

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function showToast(message) {
    if (!elements.toast) return;
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      elements.toast.hidden = true;
    }, 3200);
  }

  function typeLabel(item) {
    if (item.category) return item.category;
    if (item.type === "video") return "Video Ad";
    if (item.type === "image") return "Images & Characters";
    if (item.type === "beat") return "Beat";
    return "Portfolio";
  }

  function typeIcon(item) {
    if (item.type === "video") return "▶";
    if (item.type === "image") return "◈";
    if (item.type === "beat") return "♫";
    return "✦";
  }

  function itemMatches(item) {
    const matchesFilter = state.filter === "all" || item.type === state.filter;
    if (!matchesFilter) return false;
    if (!state.search) return true;
    const haystack = [
      item.title,
      item.description,
      item.category,
      item.style,
      ...(Array.isArray(item.tags) ? item.tags : [])
    ].join(" ").toLowerCase();
    return haystack.includes(state.search);
  }

  function sortWork(items) {
    return [...items].sort((a, b) => {
      if (state.sort === "title") return String(a.title || "").localeCompare(String(b.title || ""));
      if (state.sort === "newest") return String(b.date || "").localeCompare(String(a.date || ""));
      const featuredDifference = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featuredDifference) return featuredDifference;
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
  }

  function thumbnailHtml(item) {
    const hue = Number.isFinite(Number(item.hue)) ? Number(item.hue) : 260;
    const sampleBadge = item.placeholder ? '<span class="sample-badge">Sample slot</span>' : "";
    let media = `<span class="thumb-icon" aria-hidden="true">${typeIcon(item)}</span>`;

    if (item.type === "beat" && (item.cover || item.poster)) {
      media = `<img src="${escapeHtml(item.cover || item.poster)}" alt="${escapeHtml(item.title || "Beat cover")}" loading="lazy">`;
    } else if (item.type === "image" && item.src) {
      media = `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title || "Portfolio image")}" loading="lazy">`;
    } else if (item.type === "video" && item.poster) {
      media = `<img src="${escapeHtml(item.poster)}" alt="${escapeHtml(item.title || "Video poster")}" loading="lazy">`;
    } else if (item.type === "video" && item.src) {
      media = `<video src="${escapeHtml(item.src)}" muted playsinline preload="metadata" aria-hidden="true"></video>`;
    } else if (item.type === "video" && item.youtubeId) {
      media = `<img src="https://img.youtube.com/vi/${encodeURIComponent(item.youtubeId)}/hqdefault.jpg" alt="${escapeHtml(item.title || "Video poster")}" loading="lazy">`;
    }

    const badge = item.type === "beat"
      ? '<span class="play-badge">♫ Listen</span>'
      : item.type === "video"
        ? '<span class="play-badge">▶ Watch</span>'
        : '<span class="play-badge">View</span>';

    return `<div class="work-thumb" style="--hue:${hue}">${sampleBadge}${media}${badge}</div>`;
  }

  function renderWork() {
    state.visibleWork = sortWork(allWork.filter(itemMatches));
    elements.workGrid.innerHTML = state.visibleWork.map((item, index) => {
      const tags = Array.isArray(item.tags) && item.tags.length
        ? `<div class="tag-row">${item.tags.slice(0, 4).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>`
        : "";
      return `
        <button class="work-card" type="button" data-work-index="${index}" aria-label="Open ${escapeHtml(item.title || "portfolio item")}">
          ${thumbnailHtml(item)}
          <span class="work-meta">
            <span class="work-kind">${escapeHtml(typeLabel(item))}</span>
            <h3>${escapeHtml(item.title || "Untitled work")}</h3>
            <p>${escapeHtml(item.description || "")}</p>
            ${tags}
          </span>
        </button>`;
    }).join("");

    elements.emptyState.hidden = state.visibleWork.length > 0;
    elements.workGrid.hidden = state.visibleWork.length === 0;

    $$(".work-card").forEach((card) => {
      card.addEventListener("click", () => {
        const item = state.visibleWork[Number(card.dataset.workIndex)];
        if (!item) return;
        if (item.type === "beat") {
          handleBeatCard(item);
        } else {
          openLightbox(item);
        }
      });
    });
  }

  function handleBeatCard(item) {
    document.querySelector("#beats")?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (item.placeholder || !item.src) {
      showToast("This beat slot is ready for an audio sample.");
      return;
    }
    const index = playlist.findIndex((track) => track.id === item.id || track.src === item.src);
    if (index >= 0) playTrack(index);
  }

  function openLightbox(item) {
    state.lightboxItems = state.visibleWork.filter((entry) => entry.type !== "beat");
    state.lightboxIndex = Math.max(0, state.lightboxItems.findIndex((entry) => entry.id === item.id));
    renderLightbox();
    elements.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    elements.lightboxClose.focus();
  }

  function renderLightbox() {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    const hue = Number.isFinite(Number(item.hue)) ? Number(item.hue) : 260;

    if (item.placeholder) {
      elements.lightboxBody.innerHTML = `<div class="placeholder-preview" style="--hue:${hue}" aria-hidden="true">${typeIcon(item)}</div>`;
    } else if (item.type === "video" && item.youtubeId) {
      elements.lightboxBody.innerHTML = `
        <iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtubeId)}?rel=0"
          title="${escapeHtml(item.title || "Portfolio video")}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen></iframe>`;
    } else if (item.type === "video" && item.src) {
      const poster = item.poster ? ` poster="${escapeHtml(item.poster)}"` : "";
      elements.lightboxBody.innerHTML = `<video src="${escapeHtml(item.src)}"${poster} controls autoplay playsinline></video>`;
    } else if (item.type === "image" && item.src) {
      elements.lightboxBody.innerHTML = `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title || "Portfolio image")}">`;
    } else {
      elements.lightboxBody.innerHTML = `<div class="placeholder-preview" style="--hue:${hue}" aria-hidden="true">${typeIcon(item)}</div>`;
    }

    elements.lightboxTitle.textContent = item.title || "Portfolio item";
    elements.lightboxCaption.textContent = item.placeholder
      ? `${item.description || ""} Add the real sample in portfolio-data.js to replace this slot.`
      : item.description || "";
    elements.lightboxPrev.disabled = state.lightboxItems.length < 2;
    elements.lightboxNext.disabled = state.lightboxItems.length < 2;
  }

  function moveLightbox(direction) {
    if (state.lightboxItems.length < 2) return;
    state.lightboxIndex = (state.lightboxIndex + direction + state.lightboxItems.length) % state.lightboxItems.length;
    renderLightbox();
  }

  function closeLightbox() {
    elements.lightbox.hidden = true;
    elements.lightboxBody.innerHTML = "";
    document.body.style.overflow = "";
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function renderPlaylist() {
    elements.trackList.innerHTML = playlist.map((track, index) => {
      const isCurrent = index === state.currentTrack;
      const isPlaying = isCurrent && !elements.audio.paused;
      const stateLabel = track.placeholder || !track.src
        ? "Sample slot"
        : isPlaying
          ? "Playing"
          : isCurrent
            ? "Paused"
            : "Play";
      return `
        <li>
          <button type="button" data-track-index="${index}" class="${isCurrent ? "playing" : ""}" ${track.placeholder || !track.src ? "disabled" : ""}>
            <span>
              <span class="track-title">${escapeHtml(track.title || "Untitled beat")}</span>
              <span class="track-meta">${escapeHtml(track.style || track.category || "Instrumental")}</span>
            </span>
            <span class="track-state">${stateLabel}</span>
          </button>
        </li>`;
    }).join("");

    $$("[data-track-index]").forEach((button) => {
      button.addEventListener("click", () => playTrack(Number(button.dataset.trackIndex)));
    });

    const playableCount = playlist.filter((track) => track.src && !track.placeholder).length;
    const hasPlayable = playableCount > 0;
    elements.playPause.disabled = !hasPlayable;
    elements.prevTrack.disabled = playableCount < 2;
    elements.nextTrack.disabled = playableCount < 2;
    elements.seekBar.disabled = !hasPlayable || state.currentTrack < 0;
    elements.playerNote.hidden = hasPlayable;
    if (!hasPlayable) {
      elements.playerNote.textContent = "Beat samples will appear here once they are added to the portfolio.";
    }
  }

  async function playTrack(index) {
    const track = playlist[index];
    if (!track?.src || track.placeholder) return;

    if (state.currentTrack === index && elements.audio.src) {
      if (elements.audio.paused) {
        await elements.audio.play().catch(() => showToast("Your browser could not play this audio file."));
      } else {
        elements.audio.pause();
      }
      updatePlayerUi();
      return;
    }

    state.currentTrack = index;
    elements.audio.src = track.src;
    elements.nowPlaying.textContent = track.title || "Untitled beat";
    elements.nowPlayingStyle.textContent = track.style || track.category || "Instrumental";
    if (track.cover) {
      elements.disc.style.backgroundImage = `url("${track.cover}")`;
      elements.disc.classList.add("has-cover");
    } else {
      elements.disc.style.backgroundImage = "";
      elements.disc.classList.remove("has-cover");
    }
    elements.seekBar.value = "0";
    elements.currentTime.textContent = "0:00";
    elements.duration.textContent = "0:00";
    renderPlaylist();

    try {
      await elements.audio.play();
    } catch {
      showToast("Your browser could not play this audio file. Check the file path and format.");
    }
    updatePlayerUi();
  }

  function stepTrack(direction) {
    const playableIndexes = playlist
      .map((track, index) => track.src && !track.placeholder ? index : -1)
      .filter((index) => index >= 0);
    if (!playableIndexes.length) return;
    const currentPosition = Math.max(0, playableIndexes.indexOf(state.currentTrack));
    const nextPosition = (currentPosition + direction + playableIndexes.length) % playableIndexes.length;
    playTrack(playableIndexes[nextPosition]);
  }

  function updatePlayerUi() {
    const playing = !elements.audio.paused && !elements.audio.ended;
    elements.playPause.textContent = playing ? "⏸" : "▶";
    elements.disc.classList.toggle("spinning", playing);
    elements.seekBar.disabled = state.currentTrack < 0 || !Number.isFinite(elements.audio.duration);
    renderPlaylist();
  }

  function initTheme() {
    const saved = window.localStorage.getItem("mmg-theme");
    const preferred = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    document.documentElement.dataset.theme = saved || preferred;
    elements.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      window.localStorage.setItem("mmg-theme", next);
      showToast(`${next === "light" ? "Light" : "Dark"} theme on.`);
    });
  }

  function initNavigation() {
    elements.navToggle.addEventListener("click", () => {
      const open = elements.siteNav.classList.toggle("open");
      elements.navToggle.setAttribute("aria-expanded", String(open));
      elements.navToggle.textContent = open ? "✕" : "☰";
    });
    $$(".site-nav a").forEach((link) => {
      link.addEventListener("click", () => {
        elements.siteNav.classList.remove("open");
        elements.navToggle.setAttribute("aria-expanded", "false");
        elements.navToggle.textContent = "☰";
      });
    });

    const sections = $$("main section[id]");
    const navLinks = $$(".site-nav a[href^='#']");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
        });
      }, { rootMargin: "-35% 0px -55% 0px" });
      sections.forEach((section) => observer.observe(section));
    }
  }

  function initReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
  }

  function initWorkControls() {
    $$(".filter-btn").forEach((button) => {
      button.addEventListener("click", () => {
        $$(".filter-btn").forEach((entry) => entry.classList.toggle("active", entry === button));
        state.filter = button.dataset.filter || "all";
        renderWork();
      });
    });
    elements.workSearch.addEventListener("input", () => {
      state.search = elements.workSearch.value.trim().toLowerCase();
      renderWork();
    });
    elements.workSort.addEventListener("change", () => {
      state.sort = elements.workSort.value;
      renderWork();
    });
    elements.resetWork.addEventListener("click", () => {
      state.filter = "all";
      state.search = "";
      state.sort = "featured";
      elements.workSearch.value = "";
      elements.workSort.value = "featured";
      $$(".filter-btn").forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
      renderWork();
    });
  }

  function initPlayer() {
    elements.audio.volume = Number(elements.volumeBar.value);
    elements.playPause.addEventListener("click", () => {
      if (state.currentTrack >= 0) {
        playTrack(state.currentTrack);
      } else {
        const firstPlayable = playlist.findIndex((track) => track.src && !track.placeholder);
        if (firstPlayable >= 0) playTrack(firstPlayable);
      }
    });
    elements.prevTrack.addEventListener("click", () => stepTrack(-1));
    elements.nextTrack.addEventListener("click", () => stepTrack(1));
    elements.volumeBar.addEventListener("input", () => {
      elements.audio.volume = Number(elements.volumeBar.value);
    });
    elements.seekBar.addEventListener("input", () => {
      if (Number.isFinite(elements.audio.duration)) {
        elements.audio.currentTime = (Number(elements.seekBar.value) / 100) * elements.audio.duration;
      }
    });
    elements.audio.addEventListener("loadedmetadata", () => {
      elements.duration.textContent = formatTime(elements.audio.duration);
      updatePlayerUi();
    });
    elements.audio.addEventListener("timeupdate", () => {
      elements.currentTime.textContent = formatTime(elements.audio.currentTime);
      if (Number.isFinite(elements.audio.duration) && elements.audio.duration > 0) {
        elements.seekBar.value = String((elements.audio.currentTime / elements.audio.duration) * 100);
      }
    });
    elements.audio.addEventListener("play", updatePlayerUi);
    elements.audio.addEventListener("pause", updatePlayerUi);
    elements.audio.addEventListener("ended", () => {
      const playableCount = playlist.filter((track) => track.src && !track.placeholder).length;
      if (playableCount > 1) stepTrack(1);
      else updatePlayerUi();
    });
    elements.audio.addEventListener("error", () => {
      if (state.currentTrack >= 0) showToast("That audio file could not be loaded. Check its path in portfolio-data.js.");
      updatePlayerUi();
    });
  }

  function initLightbox() {
    elements.lightboxClose.addEventListener("click", closeLightbox);
    elements.lightboxPrev.addEventListener("click", () => moveLightbox(-1));
    elements.lightboxNext.addEventListener("click", () => moveLightbox(1));
    elements.lightbox.addEventListener("click", (event) => {
      if (event.target === elements.lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (elements.lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") moveLightbox(-1);
      if (event.key === "ArrowRight") moveLightbox(1);
    });
  }

  function initContact() {
    elements.copyEmail.addEventListener("click", async () => {
      const email = profile.email || "muhammadgmaina@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        showToast("Email address copied.");
      } catch {
        showToast(email);
      }
    });

    elements.contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(elements.contactForm);
      const service = String(form.get("service") || "Portfolio enquiry");
      const subject = `${service} — enquiry from ${form.get("name") || "website visitor"}`;
      const lines = [
        `Name: ${form.get("name") || ""}`,
        `Email: ${form.get("email") || ""}`,
        `Service needed: ${service}`,
        `Timeline: ${form.get("timeline") || "Not specified"}`,
        `Budget / pay range: ${form.get("budget") || "Not specified"}`,
        "",
        String(form.get("message") || "")
      ];
      const email = profile.email || "muhammadgmaina@gmail.com";
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      showToast("Your email app should open with the message ready.");
    });
  }

  function initPremiumEffects() {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      if (elements.scrollProgress) elements.scrollProgress.style.width = `${progress}%`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    const visual = elements.heroVisual?.querySelector(".visual-main");
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!visual || !finePointer || reducedMotion) return;

    elements.heroVisual.addEventListener("pointermove", (event) => {
      const rect = elements.heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      visual.style.transform = `rotate(2deg) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
    });
    elements.heroVisual.addEventListener("pointerleave", () => {
      visual.style.transform = "rotate(2deg)";
    });
  }

  elements.year.textContent = String(new Date().getFullYear());
  initTheme();
  initNavigation();
  initReveal();
  initWorkControls();
  initPlayer();
  initLightbox();
  initContact();
  initPremiumEffects();
  renderWork();
  renderPlaylist();
})();
