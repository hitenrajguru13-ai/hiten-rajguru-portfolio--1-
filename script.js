/* =============================================================
   Hiten Rajguru — Portfolio interactions
   Vanilla JS, no dependencies.
   ============================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Intro reveal ---------- */
  var intro = $("[data-intro]");
  function dismissIntro() {
    if (!intro) return;
    intro.classList.add("is-done");
    window.setTimeout(function () { if (intro && intro.parentNode) intro.parentNode.removeChild(intro); }, 800);
  }
  if (intro) {
    if (reduceMotion) {
      dismissIntro();
    } else {
      window.addEventListener("load", function () {
        window.setTimeout(dismissIntro, 1150);
      });
      // Safety fallback if load already fired / is slow.
      window.setTimeout(dismissIntro, 2600);
    }
  }

  /* ---------- Current year ---------- */
  var year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header scrolled state + scroll progress ---------- */
  var header = $("[data-header]");
  var progress = $("[data-progress]");

  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 18);
    if (progress) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = pct + "%";
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  var nav = $("[data-nav]");
  var navToggle = $("[data-nav-toggle]");
  var navLinks = $$(".nav-link");

  function closeNav() {
    if (!nav) return;
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
      navToggle.innerHTML = '<i class="bi bi-list" aria-hidden="true"></i>';
    }
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      document.body.classList.toggle("menu-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      navToggle.innerHTML = isOpen
        ? '<i class="bi bi-x-lg" aria-hidden="true"></i>'
        : '<i class="bi bi-list" aria-hidden="true"></i>';
    });
  }
  navLinks.forEach(function (link) { link.addEventListener("click", closeNav); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav && nav.classList.contains("open")) {
      closeNav();
      if (navToggle) navToggle.focus();
    }
  });

  /* ---------- Active section highlight ---------- */
  var sections = $$("main section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Role typewriter ---------- */
  var typewriter = $("[data-typewriter]");
  var roles = [
    "UI/UX Designer",
    "Front-End Developer",
    "Motion Designer",
    "Visual Designer",
    "Creative Technologist"
  ];
  if (typewriter) {
    if (reduceMotion) {
      typewriter.textContent = roles[0];
    } else {
      var rIndex = 0, cIndex = 0, deleting = false;
      var tick = function () {
        var word = roles[rIndex];
        typewriter.textContent = word.slice(0, cIndex);
        var delay;
        if (!deleting && cIndex < word.length) { cIndex++; delay = 70; }
        else if (!deleting && cIndex === word.length) { deleting = true; delay = 1400; }
        else if (deleting && cIndex > 0) { cIndex--; delay = 34; }
        else { deleting = false; rIndex = (rIndex + 1) % roles.length; delay = 320; }
        window.setTimeout(tick, delay);
      };
      tick();
    }
  }

  /* ---------- Cursor glow (desktop only) ---------- */
  var cursor = $("[data-cursor]");
  if (cursor && !isTouch && !reduceMotion) {
    var cx = 0, cy = 0, tx = 0, ty = 0, raf = null;
    var render = function () {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      cursor.style.transform = "translate3d(" + (cx - 230) + "px," + (cy - 230) + "px,0)";
      raf = Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4 ? requestAnimationFrame(render) : null;
    };
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      tx = e.clientX; ty = e.clientY;
      cursor.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cursor.style.opacity = "0"; });
  }

  /* ---------- Magnetic buttons (desktop only) ---------- */
  if (!isTouch && !reduceMotion) {
    $$("[data-magnetic]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - r.left - r.width / 2;
        var my = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + mx * 0.18 + "px," + my * 0.28 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- Subtle hero logo parallax ---------- */
  var parallax = $("[data-parallax]");
  if (parallax && !isTouch && !reduceMotion) {
    var hero = $(".hero");
    if (hero) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        parallax.style.transform = "translate(" + px * 16 + "px," + py * 16 + "px)";
      });
      hero.addEventListener("pointerleave", function () { parallax.style.transform = ""; });
    }
  }

  /* ---------- Lazy-load looping motion clips ---------- */
  var motionClips = $$(".motion-clip");
  function loadClip(video) {
    if (video.dataset.loaded) return;
    var mp4 = video.getAttribute("data-src-mp4");
    var webm = video.getAttribute("data-src-webm");
    if (webm) { var sW = document.createElement("source"); sW.src = webm; sW.type = "video/webm"; video.appendChild(sW); }
    if (mp4) { var sM = document.createElement("source"); sM.src = mp4; sM.type = "video/mp4"; video.appendChild(sM); }
    video.dataset.loaded = "true";
    video.load();
  }
  if (motionClips.length) {
    if ("IntersectionObserver" in window) {
      var clipObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var v = entry.target;
          if (entry.isIntersecting) {
            loadClip(v);
            if (!reduceMotion) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          } else if (!v.paused) {
            v.pause();
          }
        });
      }, { threshold: 0.35 });
      motionClips.forEach(function (v) { clipObserver.observe(v); });
    } else {
      motionClips.forEach(loadClip);
    }
  }

  /* ---------- Project filtering ---------- */
  var filters = $$(".filter");
  var cards = $$(".work-card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-filter");
      filters.forEach(function (f) {
        var active = f === btn;
        f.classList.toggle("is-active", active);
        f.setAttribute("aria-selected", String(active));
      });
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cats") || "").split(/\s+/);
        var match = value === "all" || cats.indexOf(value) !== -1;
        if (reduceMotion) {
          card.classList.toggle("is-hidden", !match);
          return;
        }
        if (match) {
          card.classList.remove("is-hidden");
          // trigger a soft fade-in
          card.classList.add("filtering");
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { card.classList.remove("filtering"); });
          });
        } else {
          card.classList.add("filtering");
          window.setTimeout(function () { card.classList.add("is-hidden"); }, 220);
        }
      });
    });
  });

  /* ---------- Modal helpers (focus management) ---------- */
  var lastFocused = null;
  function openModal(modal) {
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }
  function closeModal(modal, onClose) {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
    if (typeof onClose === "function") onClose();
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  /* ---------- YouTube video modal ---------- */
  var videoModal = $("[data-video-modal]");
  var videoFrame = $("[data-video-frame]");
  function openVideo(id, title) {
    if (!videoModal || !videoFrame || !id) return;
    var watch = "https://youtu.be/" + id;
    videoFrame.innerHTML = "";
    // On a local file (file://) YouTube blocks embeds — show a poster that opens YouTube instead.
    if (location.protocol === "file:") {
      var poster = document.createElement("a");
      poster.className = "video-poster";
      poster.href = watch;
      poster.target = "_blank";
      poster.rel = "noopener noreferrer";
      poster.setAttribute("aria-label", "Play " + (title || "video") + " on YouTube");
      poster.innerHTML =
        '<img src="https://img.youtube.com/vi/' + id + '/hqdefault.jpg" alt="" />' +
        '<span class="vp-play"><i class="bi bi-play-fill" aria-hidden="true"></i></span>' +
        '<span class="vp-note"><i class="bi bi-youtube" aria-hidden="true"></i> Play on YouTube — in-page playback works once the site is live</span>';
      videoFrame.appendChild(poster);
      openModal(videoModal);
      return;
    }
    var params = "autoplay=1&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&origin=" + encodeURIComponent(location.origin);
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube.com/embed/" + id + "?" + params;
    iframe.title = title || "Video player";
    iframe.setAttribute("frameborder", "0");
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    videoFrame.appendChild(iframe);
    var fb = document.createElement("a");
    fb.className = "video-fallback";
    fb.href = watch;
    fb.target = "_blank";
    fb.rel = "noopener noreferrer";
    fb.innerHTML = '<i class="bi bi-youtube" aria-hidden="true"></i> Trouble playing? Watch on YouTube';
    videoFrame.appendChild(fb);
    openModal(videoModal);
  }
  function closeVideo() {
    if (!videoModal) return;
    closeModal(videoModal, function () { if (videoFrame) videoFrame.innerHTML = ""; });
  }
  $$(".video-open").forEach(function (el) {
    el.addEventListener("click", function () {
      openVideo(el.getAttribute("data-video-id"), el.getAttribute("data-video-title"));
    });
  });
  if (videoModal) {
    $$("[data-close-modal]", videoModal).forEach(function (el) {
      el.addEventListener("click", closeVideo);
    });
  }

  /* ---------- Motion (local video) modal ---------- */
  var motionModal = $("[data-motion-modal]");
  var motionFrame = $("[data-motion-frame]");
  var motionSources = {
    kinetic: {
      mp4: "assets/video/kinetic-name-typography.mp4",
      webm: "assets/video/kinetic-name-typography.webm",
      poster: "assets/img/kinetic-typography-poster.jpg",
      label: "Kinetic name typography motion piece"
    },
    electro: {
      mp4: "assets/video/electro-fest-animated-poster.mp4",
      webm: "assets/video/electro-fest-animated-poster.webm",
      poster: "assets/img/electro-fest-poster.jpg",
      label: "Electro Fest animated poster"
    }
  };
  function openMotion(key) {
    var src = motionSources[key];
    if (!motionModal || !motionFrame || !src) return;
    var video = document.createElement("video");
    video.setAttribute("controls", "");
    video.setAttribute("loop", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("autoplay", "");
    video.setAttribute("aria-label", src.label);
    video.poster = src.poster;
    var sW = document.createElement("source"); sW.src = src.webm; sW.type = "video/webm";
    var sM = document.createElement("source"); sM.src = src.mp4; sM.type = "video/mp4";
    video.appendChild(sW); video.appendChild(sM);
    motionFrame.innerHTML = "";
    motionFrame.appendChild(video);
    openModal(motionModal);
    if (!reduceMotion) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function closeMotion() {
    if (!motionModal) return;
    closeModal(motionModal, function () { if (motionFrame) motionFrame.innerHTML = ""; });
  }
  $$(".motion-open").forEach(function (el) {
    el.addEventListener("click", function () { openMotion(el.getAttribute("data-motion")); });
  });
  if (motionModal) {
    $$("[data-close-motion]", motionModal).forEach(function (el) {
      el.addEventListener("click", closeMotion);
    });
  }

  /* ESC closes whichever modal is open */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (videoModal && videoModal.classList.contains("is-open")) closeVideo();
    if (motionModal && motionModal.classList.contains("is-open")) closeMotion();
  });

  /* ---------- Copy email ---------- */
  var copyBtn = $("[data-copy-email]");
  if (copyBtn) {
    var label = $("[data-copy-label]", copyBtn);
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-copy-email");
      var done = function () {
        copyBtn.classList.add("copied");
        if (label) label.textContent = "Copied";
        window.setTimeout(function () {
          copyBtn.classList.remove("copied");
          if (label) label.textContent = "Copy";
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(function () { fallbackCopy(email, done); });
      } else {
        fallbackCopy(email, done);
      }
    });
  }
  function fallbackCopy(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (err) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  /* ---------- Contact form → mailto ---------- */
  var form = $("[data-contact-form]");
  var note = $("[data-form-note]");
  var EMAIL = "hitenrajguru06@gmail.com";
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = new FormData(form);
      var name = (data.get("name") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();
      var project = (data.get("project") || "").toString();
      var message = (data.get("message") || "").toString().trim();

      var subject = encodeURIComponent("Portfolio enquiry — " + (name || "New message"));
      var body = encodeURIComponent(
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Project type: " + project + "\n\n" +
        message
      );
      if (note) note.textContent = "Opening your email app with the message ready to send…";
      window.location.href = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
    });
  }

  /* ---------- Stickman guide ---------- */
  (function initStickman() {
    var stage = $("[data-stickman]");
    if (!stage) return;

    var SVG_NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "sm-svg");
    svg.setAttribute("viewBox", "0 0 80 104");
    svg.innerHTML =
      '<ellipse class="sm-shadow" cx="40" cy="99" rx="16" ry="3.2"></ellipse>' +
      '<g class="sm-figure">' +
        '<line class="sm-leg sm-legL" x1="40" y1="66" x2="33" y2="92"></line>' +
        '<line class="sm-leg sm-legR" x1="40" y1="66" x2="47" y2="92"></line>' +
        '<line class="sm-spine" x1="40" y1="34" x2="40" y2="66"></line>' +
        '<line class="sm-arm sm-armL" x1="40" y1="42" x2="28" y2="56"></line>' +
        '<line class="sm-arm sm-armR" x1="40" y1="42" x2="52" y2="56"></line>' +
        '<g class="sm-head-grp">' +
          '<circle class="sm-head" cx="40" cy="22" r="12"></circle>' +
          '<g class="sm-eyes">' +
            '<circle class="sm-eye" cx="35.5" cy="21" r="2.6"></circle>' +
            '<circle class="sm-eye" cx="44.5" cy="21" r="2.6"></circle>' +
            '<circle class="sm-pupil sm-pupL" cx="35.5" cy="21" r="1.2"></circle>' +
            '<circle class="sm-pupil sm-pupR" cx="44.5" cy="21" r="1.2"></circle>' +
          '</g>' +
          '<path class="sm-mouth" d="M35 28 q5 4 10 0"></path>' +
        '</g>' +
        '<g class="sm-prop">' +
          '<g class="prop-phone" style="display:none">' +
            '<rect x="49" y="39" width="13" height="21" rx="2.6" fill="#0b0e0f" stroke="#e9eeee" stroke-width="2"></rect>' +
            '<rect x="51" y="42" width="9" height="13" rx="1" fill="#37d6c4"></rect>' +
          '</g>' +
          '<g class="prop-can" style="display:none">' +
            '<rect x="50" y="44" width="9" height="15" rx="2" fill="#37d6c4" stroke="#e9eeee" stroke-width="2"></rect>' +
            '<rect x="50" y="44" width="9" height="3.4" fill="#e9eeee"></rect>' +
          '</g>' +
          '<g class="prop-cam" style="display:none">' +
            '<rect x="30" y="11" width="21" height="15" rx="2.5" fill="#0b0e0f" stroke="#e9eeee" stroke-width="2"></rect>' +
            '<rect x="46" y="8" width="7" height="5" rx="1" fill="#0b0e0f" stroke="#e9eeee" stroke-width="1.6"></rect>' +
            '<circle cx="40.5" cy="18.5" r="4.4" fill="none" stroke="#37d6c4" stroke-width="2"></circle>' +
          '</g>' +
          '<g class="prop-pad" style="display:none">' +
            '<rect x="50" y="45" width="22" height="19" rx="1.8" fill="#0b0e0f" stroke="#e9eeee" stroke-width="1.8"></rect>' +
            '<path d="M54 57 q5 -7 10 -1 q3 3 5 0" fill="none" stroke="#37d6c4" stroke-width="1.4"></path>' +
          '</g>' +
          '<g class="prop-pencil" style="display:none">' +
            '<line x1="45" y1="57" x2="61" y2="49" stroke="#e9eeee" stroke-width="3" stroke-linecap="round"></line>' +
            '<line x1="59.4" y1="49.8" x2="61" y2="49" stroke="#37d6c4" stroke-width="3.6" stroke-linecap="round"></line>' +
          '</g>' +
          '<g class="prop-laptop" style="display:none">' +
            '<rect x="44" y="59" width="25" height="3.4" rx="1" fill="#0b0e0f" stroke="#e9eeee" stroke-width="1.6"></rect>' +
            '<rect x="47" y="48" width="20" height="12" rx="1.2" fill="#0b0e0f" stroke="#e9eeee" stroke-width="1.6"></rect>' +
            '<rect x="49" y="50" width="16" height="8" fill="#37d6c4"></rect>' +
          '</g>' +
          '<g class="prop-bigcam" style="display:none">' +
            '<rect x="27" y="10" width="22" height="16" rx="2" fill="#0b0e0f" stroke="#e9eeee" stroke-width="2"></rect>' +
            '<circle cx="31" cy="8" r="4.2" fill="#0b0e0f" stroke="#e9eeee" stroke-width="1.8"></circle>' +
            '<circle cx="43" cy="8" r="4.2" fill="#0b0e0f" stroke="#e9eeee" stroke-width="1.8"></circle>' +
            '<rect x="48" y="14" width="12" height="8" rx="1" fill="#0b0e0f" stroke="#e9eeee" stroke-width="2"></rect>' +
            '<circle cx="60" cy="18" r="3.2" fill="none" stroke="#37d6c4" stroke-width="2"></circle>' +
          '</g>' +
        '</g>' +
      '</g>';

    var man = document.createElement("div");
    man.className = "stickman";
    man.appendChild(svg);
    var bubble = document.createElement("div");
    bubble.className = "stickman-bubble";
    man.appendChild(bubble);
    stage.appendChild(man);

    var legL = svg.querySelector(".sm-legL"), legR = svg.querySelector(".sm-legR"),
        armL = svg.querySelector(".sm-armL"), armR = svg.querySelector(".sm-armR"),
        figure = svg.querySelector(".sm-figure"), headGrp = svg.querySelector(".sm-head-grp"),
        eyes = svg.querySelector(".sm-eyes"), pupL = svg.querySelector(".sm-pupL"),
        pupR = svg.querySelector(".sm-pupR"), mouth = svg.querySelector(".sm-mouth"),
        phoneG = svg.querySelector(".prop-phone"), canG = svg.querySelector(".prop-can"),
        camG = svg.querySelector(".prop-cam"), pencilG = svg.querySelector(".prop-pencil"),
        padG = svg.querySelector(".prop-pad"), lapG = svg.querySelector(".prop-laptop"),
        bigcamG = svg.querySelector(".prop-bigcam");

    var VW = man.offsetWidth || 58, VH = man.offsetHeight || 104;
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function place() { man.style.transform = "translate(" + (feetX - VW / 2) + "px," + (feetY - VH) + "px)"; }
    var W = function () { return window.innerWidth; }, H = function () { return window.innerHeight; };

    var feetX = W() * 0.5, feetY = H() - 14, tX = feetX, tY = feetY;
    var facing = 1, phase = 0, jumpY = 0, jumpVel = 0, airborne = false, spin = 0;
    var pointer = { x: W() * 0.5, y: H() * 0.5, active: false };
    var armPose = { l: null, r: null };
    var hoverEl = null, ambientEl = null, ambientT = 0, curAct = null, curName = "";
    var bubbleT = 0, blinkT = 800, blinking = false, welcomeActive = false, enabled = true;

    var ACT_EMOJI = { phone: "\uD83D\uDCF1", drink: "\uD83E\uDD64", camera: "\uD83C\uDFAC", drive: "\uD83D\uDE97", present: "\u2728", dance: "\uD83D\uDCAB" };

    function projectInfo(el) {
      var card = el.closest ? el.closest(".work-card, .spread, .feature-card") : null;
      if (!card) return null;
      var name = card.getAttribute("data-guide-name");
      if (!name) { var h = card.querySelector("h2, h3"); name = h ? h.textContent.trim() : ""; }
      var act = card.getAttribute("data-guide-act");
      if (!act) {
        var cats = card.getAttribute("data-cats") || "";
        if (/blitz/i.test(name)) act = "drink";
        else if (card.querySelector && card.querySelector("[data-motion]")) act = "dance";
        else if (/\bvideo\b/.test(cats)) act = "camera";
        else if (/\b3d\b/.test(cats)) act = "drive";
        else if (/\buiux\b/.test(cats)) act = "phone";
        else act = "present";
      }
      return { name: name, act: act };
    }
    function projectBubble(info) { return (info.name ? info.name + " " : "") + (ACT_EMOJI[info.act] || "\u2728"); }
    function actionBubble(el) {
      var t = (el.getAttribute("aria-label") || el.textContent || "").trim().toLowerCase();
      if (el.matches("[data-copy-email], .copy-email")) return "Copy it! \uD83D\uDCCB";
      if (/r\u00e9sum\u00e9|resume/.test(t)) return "Resume \u2192";
      if (el.matches(".filter")) return "Pick one \uD83D\uDD0E";
      if (/github/.test(t)) return "GitHub \uD83D\uDC19";
      if (/instagram/.test(t)) return "Instagram \uD83D\uDCF8";
      if (/youtube/.test(t)) return "YouTube \u25B6\uFE0F";
      if (/email|envelope|say hi/.test(t)) return "Say hi \u2709\uFE0F";
      return "Tap it \uD83D\uDC46";
    }
    function say(text, dur) { bubble.textContent = text; bubble.classList.add("show"); bubbleT = dur || 1500; }
    function showProp(which) {
      phoneG.style.display = which === "phone" ? "" : "none";
      canG.style.display = which === "drink" ? "" : "none";
      camG.style.display = which === "camera" ? "" : "none";
      padG.style.display = which === "draw" ? "" : "none";
      pencilG.style.display = which === "draw" ? "" : "none";
      lapG.style.display = which === "laptop" ? "" : "none";
      bigcamG.style.display = which === "film" ? "" : "none";
      if (which !== "drink") canG.removeAttribute("transform");
      if (which !== "draw") pencilG.removeAttribute("transform");
    }
    var SKILL_ACT = {
      "design & ux": { act: "draw", bubble: "Design \u270F\uFE0F" },
      "development": { act: "laptop", bubble: "Code </>" },
      "creative media": { act: "film", bubble: "Lights, camera! \uD83C\uDFAC" }
    };
    function skillInfo(el) {
      var col = el.closest ? el.closest(".skill-col") : null;
      if (!col) return null;
      var h = col.querySelector(".skill-cat");
      var key = (h ? h.textContent : "").trim().toLowerCase();
      for (var kk in SKILL_ACT) { if (key.indexOf(kk) !== -1) return { name: key, act: SKILL_ACT[kk].act, bubble: SKILL_ACT[kk].bubble }; }
      return { name: key, act: "spark", bubble: "Skills \u2728" };
    }

    if (reduceMotion) {
      var sh0 = document.querySelector("[data-shutter]");
      if (sh0 && sh0.parentNode) sh0.parentNode.removeChild(sh0);
      feetX = 58; feetY = H() - 14; place(); return;
    }

    var INTERACTIVE = "a[href], button, [role=tab], .work-card, .spread, .feature-card, .social, .copy-email, .skill-col";
    function candidate(node) {
      if (!node || !node.closest) return null;
      var el = node.closest(INTERACTIVE);
      if (!el) return null;
      if (el.closest("header") || el.closest(".modal") || el.closest("[data-shutter]") || el.closest(".guide-toggle")) return null;
      return el;
    }
    function setHover(el) {
      if (el === hoverEl) return;
      hoverEl = el;
      if (el) {
        var info = projectInfo(el);
        if (info) { curAct = info.act; curName = info.name; say(projectBubble(info), 1900); return; }
        var si = skillInfo(el);
        if (si) { curAct = si.act; curName = si.name; say(si.bubble, 1800); return; }
        curAct = null; curName = ""; say(actionBubble(el), 1700);
      } else { curAct = null; armPose.l = armPose.r = null; }
    }
    if (!isTouch) {
      document.addEventListener("pointerover", function (e) { if (!welcomeActive) setHover(candidate(e.target)); }, { passive: true });
      document.addEventListener("pointerout", function (e) { if (!candidate(e.relatedTarget)) setHover(null); }, { passive: true });
      document.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    }
    window.addEventListener("touchstart", function (e) { if (e.touches && e.touches[0]) { pointer.x = e.touches[0].clientX; pointer.y = e.touches[0].clientY; } }, { passive: true });

    document.addEventListener("click", function (e) {
      if (!enabled || welcomeActive) return;
      if (!airborne) { jumpVel = -3.6; airborne = true; }
      var el = candidate(e.target);
      if (el) { var info = projectInfo(el); say(info ? projectBubble(info) : "Done! \u2714\uFE0F", 1200); }
    });
    window.addEventListener("resize", function () { VW = man.offsetWidth || VW; VH = man.offsetHeight || VH; });

    var projects = $$(".work-card, .spread");
    if ("IntersectionObserver" in window && projects.length) {
      var io = new IntersectionObserver(function (entries) {
        var best = null, bestD = Infinity;
        entries.forEach(function (en) { if (!en.isIntersecting) return; var r = en.target.getBoundingClientRect(); var d = Math.abs((r.top + r.bottom) / 2 - H() / 2); if (d < bestD) { bestD = d; best = en.target; } });
        if (best && best !== ambientEl && isTouch && !hoverEl && !welcomeActive) { ambientEl = best; ambientT = 2000; var info = projectInfo(best); if (info) { curAct = info.act; curName = info.name; say(projectBubble(info), 1800); } }
      }, { threshold: [0.5], rootMargin: "-16% 0px -16% 0px" });
      projects.forEach(function (p) { io.observe(p); });
    }

    /* Per-page welcome greeting */
    var greetings = { "page-home": "Welcome! \uD83D\uDC4B", "page-projects": "Welcome to my projects! \uD83D\uDC4B", "page-about": "Welcome \u2014 about me! \uD83D\uDC4B", "page-contact": "Let's get in touch! \u2709\uFE0F" };
    var greet = "Welcome! \uD83D\uDC4B";
    for (var gk in greetings) { if (document.body.classList.contains(gk)) greet = greetings[gk]; }

    var welcomeTX = W() * 0.5, welcomeTY = H() - 20;
    var shutter = document.querySelector("[data-shutter]");
    if (shutter) {
      welcomeActive = true;
      stage.style.zIndex = "210";
      feetX = W() * 0.5; feetY = H() - 20; tX = feetX; tY = feetY; welcomeTX = feetX; welcomeTY = feetY;
      place();
      shutter.classList.add("armed");
      setTimeout(function () { armPose.l = -152; armPose.r = 152; }, 550);
      setTimeout(function () { shutter.classList.add("is-open"); }, 900);
      setTimeout(function () { armPose.l = armPose.r = null; say(greet, 2800); }, 1650);
      setTimeout(function () { welcomeActive = false; stage.style.zIndex = ""; if (shutter && shutter.parentNode) shutter.parentNode.removeChild(shutter); }, 2250);
    } else {
      // Pages with no shutter (Home): greet once the intro settles.
      setTimeout(function () { if (!hoverEl) say(greet, 2800); }, 1500);
    }

    /* Hide / show toggle */
    var toggle = document.createElement("button");
    toggle.type = "button"; toggle.className = "guide-toggle"; toggle.setAttribute("aria-label", "Hide the guide");
    toggle.innerHTML = '<span class="gt-dot"></span><span class="gt-text">Guide</span>';
    document.body.appendChild(toggle);
    try { if (localStorage.getItem("guideOff") === "1") { enabled = false; man.style.display = "none"; toggle.classList.add("off"); } } catch (e) {}
    toggle.addEventListener("click", function () {
      enabled = !enabled; man.style.display = enabled ? "" : "none"; toggle.classList.toggle("off", !enabled);
      try { localStorage.setItem("guideOff", enabled ? "0" : "1"); } catch (e) {}
    });

    function computeTarget() {
      if (welcomeActive) { tX = welcomeTX; tY = welcomeTY; return; }
      var el = hoverEl || (isTouch ? ambientEl : null);
      if (el) { var r = el.getBoundingClientRect(); tX = clamp(r.left + Math.min(30, r.width * 0.2), 40, W() - 40); tY = clamp(r.bottom - 6, 96, H() - 8); return; }
      if (isTouch) { tX = pointer.x || W() * 0.5; tY = H() - 16; }
      else if (pointer.active) { tX = clamp(pointer.x - 66, 40, W() - 40); tY = clamp(pointer.y + 48, 130, H() - 10); }
      else { tX = W() * 0.5; tY = H() - 16; }
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(40, now - last); last = now;
      if (enabled) computeTarget();

      var dx = tX - feetX, dy = tY - feetY;
      feetX += dx * 0.09; feetY += dy * 0.12;
      var dist = Math.hypot(dx, dy), moving = dist > 2.4;
      if (Math.abs(dx) > 4) facing = dx > 0 ? 1 : -1;

      if (moving) phase += dt * 0.023 * Math.min(3.4, 1 + dist * 0.02);
      var swing = moving ? Math.sin(phase) * 24 : Math.sin(now * 0.003) * 3;

      if (airborne) { jumpVel += 0.22 * (dt / 16.7); jumpY += jumpVel * (dt / 16.7); if (jumpY >= 0) { jumpY = 0; jumpVel = 0; airborne = false; } }

      var arrived = dist < 52;
      var focusing = arrived && !welcomeActive && (hoverEl || ambientEl);
      var act = focusing ? curAct : null;
      var spinning = focusing && act === "drive";
      spin = spinning ? (spin + dt * 0.5) % 360 : 0;
      showProp(focusing ? act : null);

      legL.setAttribute("transform", "rotate(" + swing + " 40 66)");
      legR.setAttribute("transform", "rotate(" + (-swing) + " 40 66)");

      var tt = now * 0.006, aL, aR, headTilt = 0, lookBias = null;
      if (armPose.l !== null) { aL = armPose.l; aR = armPose.r; }
      else if (focusing && act) {
        switch (act) {
          case "phone": aR = -36; aL = -14 - Math.max(0, Math.sin(tt * 2.6)) * 24; lookBias = { x: 0.4, y: 1.2 }; break;
          case "drink": var d = Math.max(0, Math.sin(tt * 1.2)); aR = -30 - d * 60; headTilt = -d * 15; canG.setAttribute("transform", "translate(" + (-9 * d) + " " + (-22 * d) + ")"); lookBias = { x: 0, y: -0.6 }; break;
          case "camera": aL = -120; aR = -118; break;
          case "drive": aR = 30; aL = -30; break;
          case "dance": aL = -118 + Math.sin(tt * 2.2) * 40; aR = 118 - Math.sin(tt * 2.2) * 40; break;
          case "draw": aR = -14 + Math.sin(tt * 2.6) * 8; aL = -14; pencilG.setAttribute("transform", "translate(" + (Math.sin(tt * 3.2) * 3.2) + " " + (Math.sin(tt * 4.4) * 2) + ")"); lookBias = { x: 0.5, y: 1.1 }; break;
          case "laptop": aL = 24 + Math.sin(tt * 3.4) * 9; aR = 24 + Math.sin(tt * 3.4 + 1) * 9; lookBias = { x: 0.3, y: 1.1 }; break;
          case "film": aL = -122; aR = -120 + Math.sin(tt * 1.4) * 4; lookBias = { x: 0.4, y: -0.2 }; break;
          default: aR = 64 + Math.sin(tt * 1.6) * 8; aL = -16;
        }
      } else if (focusing) { aR = 72; aL = -14; }
      else { var s2 = moving ? Math.sin(phase) * 16 : Math.sin(now * 0.003) * 4; aL = -s2; aR = s2; }
      armL.setAttribute("transform", "rotate(" + aL + " 40 42)");
      armR.setAttribute("transform", "rotate(" + aR + " 40 42)");
      headGrp.setAttribute("transform", headTilt ? "rotate(" + headTilt + " 40 34)" : "");

      var flip = "translate(40 0) scale(" + facing + " 1) translate(-40 0)";
      var sp = spin ? " rotate(" + spin + " 40 60)" : "";
      figure.setAttribute("transform", "translate(0 " + (-jumpY) + ") " + flip + sp);

      var hx = feetX, hy = feetY - VH + 22, look = pointer;
      if (focusing && hoverEl) { var rr = hoverEl.getBoundingClientRect(); look = { x: rr.left + rr.width / 2, y: rr.top + rr.height / 2 }; }
      var exx = look.x - hx, eyy = look.y - hy, elen = Math.hypot(exx, eyy) || 1;
      var pxo = (exx / elen) * 1.5 * facing, pyo = clamp((eyy / elen) * 1.5, -1.2, 1.4);
      if (lookBias) { pxo = lookBias.x * facing; pyo = lookBias.y; }
      pupL.setAttribute("transform", "translate(" + pxo + " " + pyo + ")");
      pupR.setAttribute("transform", "translate(" + pxo + " " + pyo + ")");

      blinkT -= dt;
      if (!blinking && blinkT <= 0) { blinking = true; blinkT = 120; eyes.setAttribute("transform", "translate(0 21) scale(1 0.14) translate(0 -21)"); }
      else if (blinking && blinkT <= 0) { blinking = false; blinkT = 2200 + Math.random() * 2800; eyes.setAttribute("transform", ""); }

      mouth.setAttribute("d", (airborne || act === "dance") ? "M34 27 q6 6 12 0" : "M35 28 q5 4 10 0");

      if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) bubble.classList.remove("show"); }
      if (ambientT > 0) { ambientT -= dt; if (ambientT <= 0) ambientEl = null; }

      if (enabled) place();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
