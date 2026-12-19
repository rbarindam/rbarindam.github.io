/* ==========================================================================
   Arindam Biswas — Portfolio Interactions
   Zero dependencies, pure vanilla JS.
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const darkMQ = window.matchMedia("(prefers-color-scheme: dark)");

  /* 0. Targeted Photo Protection (no visual change) ----------------------- */
  const protectedSelector = ".hero-plate-btn, .photo-card, .portrait-frame, #lightbox";
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest && e.target.closest(protectedSelector)) {
      e.preventDefault();
    }
  });
  document.addEventListener("dragstart", (e) => {
    if (
      e.target.tagName === "IMG" ||
      (e.target.closest && e.target.closest(protectedSelector))
    ) {
      e.preventDefault();
    }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
    }
  });

  /* 1. Theme Toggle (Auto / Light / Dark) --------------------------------- */
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const ICONS = {
    auto: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"></path></svg>`,
    light: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"></path></svg>`,
    dark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
  };

  function getSavedTheme() {
    try {
      const value = localStorage.getItem("theme");
      return value === "light" || value === "dark" ? value : "auto";
    } catch {
      return "auto";
    }
  }

  function applyTheme(pref) {
    if (pref === "auto") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = pref;
    }
    const effectiveDark =
      pref === "dark" || (pref === "auto" && darkMQ.matches);
    if (themeMeta) {
      themeMeta.content = effectiveDark ? "#0e1011" : "#f5f2ec";
    }
    const labels = { auto: "Auto", light: "Light", dark: "Dark" };
    if (themeIcon) themeIcon.innerHTML = ICONS[pref];
    if (themeLabel) themeLabel.textContent = labels[pref];
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        `Color theme: ${labels[pref]} (${effectiveDark ? "dark" : "light"} active). Click to switch.`
      );
    }
  }

  let themePref = getSavedTheme();
  applyTheme(themePref);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const sys = darkMQ.matches ? "dark" : "light";
      const opp = sys === "dark" ? "light" : "dark";
      if (themePref === "auto") {
        themePref = opp;
      } else if (themePref === opp) {
        themePref = sys;
      } else {
        themePref = "auto";
      }
      try {
        if (themePref === "auto") localStorage.removeItem("theme");
        else localStorage.setItem("theme", themePref);
      } catch {
        /* ignore storage errors */
      }
      applyTheme(themePref);
    });
  }

  const handleSystemChange = () => {
    if (themePref === "auto") applyTheme("auto");
  };
  if (darkMQ.addEventListener) {
    darkMQ.addEventListener("change", handleSystemChange);
  } else if (darkMQ.addListener) {
    darkMQ.addListener(handleSystemChange);
  }

  /* 2. Sticky Header & Mobile Drawer -------------------------------------- */
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const ICON_MENU = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>`;
  const ICON_CLOSE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line></svg>`;

  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  function setMenuOpen(open) {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.toggle("open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.innerHTML = open ? ICON_CLOSE : ICON_MENU;
    document.body.classList.toggle("menu-open", open);
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(!mobileNav.classList.contains("open"));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 720) setMenuOpen(false);
    });
  }

  /* 3. Scroll-Spy Active Navigation --------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => spy.observe(sec));

    const firstSection = sections[0];
    window.addEventListener(
      "scroll",
      () => {
        if (firstSection && window.scrollY < firstSection.offsetTop - 260) {
          navLinks.forEach((link) => link.classList.remove("active"));
        }
      },
      { passive: true }
    );
  }

  /* 4. Gallery Filtering & Accessible Lightbox ---------------------------- */
  const curatedContainer = document.getElementById("gallery-curated");
  const galleryCollapsible = document.getElementById("gallery-collapsible");
  const galleryExpandBtn = document.getElementById("gallery-expand-btn");
  const galleryExpandSymbol = document.getElementById("gallery-expand-symbol");
  const galleryExpandLabel = document.getElementById("gallery-expand-label");
  const filteredContainer = document.getElementById("gallery-filtered");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const galleryStatus = document.getElementById("gallery-status");

  const curatedCards = curatedContainer
    ? Array.from(curatedContainer.querySelectorAll(".photo-card"))
    : [];

  const photos = curatedCards.map((card, i) => {
    const img = card.querySelector("img");
    return {
      order: i,
      slug: card.dataset.slug || "",
      indexLabel: card.dataset.index || String(i + 1).padStart(2, "0"),
      categories: (card.dataset.categories || "").split(/\s+/).filter(Boolean),
      title: card.dataset.title || "",
      note: card.dataset.note || "",
      full: card.dataset.full || (img ? img.src : ""),
      thumb: img ? img.getAttribute("src") : "",
      alt: img ? img.alt : "",
      width: img ? Number(img.getAttribute("width")) || 0 : 0,
      height: img ? Number(img.getAttribute("height")) || 0 : 0,
    };
  });

  // Dynamically sync tab counts so adding a photo never drifts out of date
  filterBtns.forEach((btn) => {
    const key = btn.dataset.filter;
    const countEl = btn.querySelector(".count");
    if (!countEl) return;
    const count =
      key === "all"
        ? photos.length
        : photos.filter((p) => p.categories.includes(key)).length;
    countEl.textContent = String(count);
  });

  let currentList = photos;
  let currentIdx = 0;
  let lastTrigger = null;

  function renderFiltered(filter) {
    if (!curatedContainer || !filteredContainer) return;
    filterBtns.forEach((btn) => {
      const isMatch = btn.dataset.filter === filter;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    if (filter === "all") {
      curatedContainer.classList.remove("hidden");
      if (galleryCollapsible) galleryCollapsible.classList.remove("is-filtered");
      filteredContainer.classList.remove("active");
      filteredContainer.innerHTML = "";
      currentList = photos;
      if (galleryStatus) galleryStatus.textContent = `${photos.length} plates`;
      if (isGalleryCollapsible && !isGalleryExpanded) {
        updateGalleryCollapsedHeight();
      }
      return;
    }

    currentList = photos.filter((p) => p.categories.includes(filter));
    filteredContainer.innerHTML = "";

    currentList.forEach((photo, idx) => {
      const fig = document.createElement("figure");
      fig.className = "photo-card";
      fig.dataset.slug = photo.slug;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "photo-trigger";
      btn.setAttribute("aria-label", `View photo: ${photo.title}`);

      const img = document.createElement("img");
      img.className = "protected-media";
      img.src = photo.thumb;
      img.alt = photo.alt;
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      if (photo.width && photo.height) {
        img.width = photo.width;
        img.height = photo.height;
      }

      const overlay = document.createElement("span");
      overlay.className = "photo-overlay";
      const titleSpan = document.createElement("span");
      titleSpan.className = "photo-title";
      titleSpan.textContent = photo.title;
      const idxSpan = document.createElement("span");
      idxSpan.className = "photo-index";
      idxSpan.textContent = photo.indexLabel;
      overlay.append(titleSpan, idxSpan);

      btn.append(img, overlay);
      btn.addEventListener("click", () => openLightbox(idx, currentList, btn));
      fig.append(btn);
      filteredContainer.append(fig);
    });

    curatedContainer.classList.add("hidden");
    if (galleryCollapsible) galleryCollapsible.classList.add("is-filtered");
    filteredContainer.classList.add("active");
    if (galleryStatus) {
      galleryStatus.textContent = `${currentList.length} ${
        currentList.length === 1 ? "plate" : "plates"
      }`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => renderFiltered(btn.dataset.filter));
  });

  // Wire curated cards
  curatedCards.forEach((card, i) => {
    const trigger = card.querySelector(".photo-trigger");
    if (trigger) {
      trigger.addEventListener("click", () => openLightbox(i, photos, trigger));
    }
  });

  /* Collapsible preview for the curated gallery -------------------------- */
  const DESKTOP_ROWS_PREVIEW = 4;
  const MOBILE_CARDS_PREVIEW = 5;
  const mobileGalleryMq = window.matchMedia("(max-width: 720px)");
  const curatedRows = curatedContainer
    ? Array.from(curatedContainer.querySelectorAll(":scope > .gallery-row"))
    : [];
  let isGalleryExpanded = false;
  let isGalleryCollapsible = false;
  let collapsedHeight = 0;
  let expandTimer = null;
  let resizeRaf = null;

  function setHiddenCardsInert(inert) {
    if (!curatedContainer) return;
    if (!inert) {
      curatedCards.forEach((card) => card.removeAttribute("inert"));
      return;
    }
    const isMobile = mobileGalleryMq.matches;
    if (isMobile) {
      curatedCards.forEach((card, idx) => {
        if (idx >= MOBILE_CARDS_PREVIEW) card.setAttribute("inert", "");
        else card.removeAttribute("inert");
      });
      return;
    }
    const cutoffCards = new Set();
    curatedRows.slice(0, DESKTOP_ROWS_PREVIEW).forEach((row) => {
      row.querySelectorAll(".photo-card").forEach((c) => cutoffCards.add(c));
    });
    curatedCards.forEach((card) => {
      if (cutoffCards.has(card)) card.removeAttribute("inert");
      else card.setAttribute("inert", "");
    });
  }

  function computeCollapsedMetrics() {
    if (!curatedContainer || curatedContainer.classList.contains("hidden")) return null;
    const containerRect = curatedContainer.getBoundingClientRect();
    if (!containerRect.width) return null;

    if (mobileGalleryMq.matches) {
      const targetCard = curatedCards[MOBILE_CARDS_PREVIEW - 1];
      const peekCard = curatedCards[MOBILE_CARDS_PREVIEW];
      if (!targetCard || !peekCard) return null;
      const targetBottom = targetCard.getBoundingClientRect().bottom - containerRect.top;
      const peekHeight = peekCard.getBoundingClientRect().height;
      const peekOffset = Math.min(Math.round(peekHeight * 0.75), 220);
      const gap = parseFloat(getComputedStyle(curatedContainer).gap) || 12;
      return { height: Math.round(targetBottom + gap + peekOffset), veil: peekOffset };
    }

    const targetRow = curatedRows[DESKTOP_ROWS_PREVIEW - 1];
    const peekRow = curatedRows[DESKTOP_ROWS_PREVIEW];
    if (!targetRow || !peekRow) return null;
    const targetBottom = targetRow.getBoundingClientRect().bottom - containerRect.top;
    const peekHeight = peekRow.getBoundingClientRect().height;
    const peekOffset = Math.min(Math.round(peekHeight * 0.85), 260);
    const gap = parseFloat(getComputedStyle(curatedContainer).gap) || 16;
    return { height: Math.round(targetBottom + gap + peekOffset), veil: peekOffset };
  }

  function updateGalleryCollapsedHeight() {
    if (!galleryCollapsible || !curatedContainer) return;
    const metrics = computeCollapsedMetrics();
    if (!metrics) return;
    collapsedHeight = metrics.height;
    galleryCollapsible.style.setProperty("--gallery-veil-h", `${metrics.veil}px`);

    if (!isGalleryCollapsible) {
      isGalleryCollapsible = true;
      galleryCollapsible.classList.add("is-collapsible", "is-collapsed");
    }
    if (!isGalleryExpanded) {
      curatedContainer.style.maxHeight = `${collapsedHeight}px`;
      setHiddenCardsInert(true);
    }
  }

  function setGalleryExpanded(expanded) {
    if (!galleryCollapsible || !curatedContainer || !galleryExpandBtn) return;
    isGalleryExpanded = expanded;
    clearTimeout(expandTimer);

    galleryExpandBtn.setAttribute("aria-expanded", String(expanded));
    if (galleryExpandSymbol) {
      galleryExpandSymbol.textContent = expanded ? "−" : "+";
    }
    if (galleryExpandLabel) {
      galleryExpandLabel.textContent = expanded ? "collapse" : "expand";
    }

    if (expanded) {
      // Ensure every card inside the gallery is immediately visible on expand
      curatedCards.forEach((card) => card.classList.add("is-visible"));
      setHiddenCardsInert(false);
      galleryCollapsible.classList.remove("is-collapsed");
      galleryCollapsible.classList.add("is-expanded");

      const fullHeight = curatedContainer.scrollHeight;
      if (prefersReducedMotion) {
        curatedContainer.style.maxHeight = "none";
      } else {
        curatedContainer.style.maxHeight = `${fullHeight}px`;
        expandTimer = setTimeout(() => {
          if (isGalleryExpanded) curatedContainer.style.maxHeight = "none";
        }, 720);
      }
      return;
    }

    // Collapsing: lock current height first, force reflow, then animate down
    const currentHeight = curatedContainer.scrollHeight;
    curatedContainer.style.maxHeight = `${currentHeight}px`;
    void curatedContainer.offsetHeight;

    const metrics = computeCollapsedMetrics();
    if (metrics) {
      collapsedHeight = metrics.height;
      galleryCollapsible.style.setProperty("--gallery-veil-h", `${metrics.veil}px`);
    }
    galleryCollapsible.classList.remove("is-expanded");
    galleryCollapsible.classList.add("is-collapsed");
    curatedContainer.style.maxHeight = `${collapsedHeight}px`;
    setHiddenCardsInert(true);

    // Gently keep the veil in view if the user collapsed from far below
    const wrapRect = galleryCollapsible.getBoundingClientRect();
    const foldPageY = wrapRect.top + window.scrollY + collapsedHeight;
    const desiredScrollY = foldPageY - window.innerHeight + 96;
    if (window.scrollY > desiredScrollY + 40) {
      const gallerySection = document.getElementById("gallery");
      const minScrollY = gallerySection ? gallerySection.offsetTop - 24 : 0;
      window.scrollTo({
        top: Math.max(desiredScrollY, minScrollY),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }

  if (galleryCollapsible && galleryExpandBtn && curatedContainer) {
    galleryExpandBtn.addEventListener("click", () => {
      setGalleryExpanded(!isGalleryExpanded);
    });

    updateGalleryCollapsedHeight();
    window.addEventListener("load", () => {
      if (!isGalleryExpanded && !curatedContainer.classList.contains("hidden")) {
        updateGalleryCollapsedHeight();
      }
    });
    window.addEventListener("resize", () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (!isGalleryExpanded && !curatedContainer.classList.contains("hidden")) {
          updateGalleryCollapsedHeight();
        }
      });
    });
  }

  // Wire hero plate button to open the matching photograph
  document.querySelectorAll("[data-open-slug]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetSlug = el.dataset.openSlug;
      const found = photos.findIndex((p) => p.slug === targetSlug);
      if (found >= 0) openLightbox(found, photos, el);
    });
  });

  // Lightbox elements
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbNote = document.getElementById("lightbox-note");
  const lbCounter = document.getElementById("lightbox-counter");
  const lbClose = document.getElementById("lightbox-close");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  let activeSlideToken = 0;

  function showSlide(index) {
    if (!currentList.length || !lbImg) return;
    currentIdx = (index + currentList.length) % currentList.length;
    const item = currentList[currentIdx];
    const token = ++activeSlideToken;

    // Show already-cached thumbnail immediately, then swap in full native resolution
    if (item.thumb) {
      lbImg.src = item.thumb;
      lbImg.alt = item.alt;
      lbImg.style.opacity = "1";
    } else {
      lbImg.style.opacity = "0";
    }

    const nextSrc = item.full;
    const fullImg = new Image();
    fullImg.onload = () => {
      if (token !== activeSlideToken) return;
      lbImg.src = nextSrc;
      lbImg.alt = item.alt;
      lbImg.style.opacity = "1";
    };
    fullImg.onerror = () => {
      if (token === activeSlideToken) lbImg.style.opacity = "1";
    };
    fullImg.src = nextSrc;

    if (lbTitle) lbTitle.textContent = item.title;
    if (lbNote) lbNote.textContent = item.note;
    if (lbCounter) {
      lbCounter.textContent = `${String(currentIdx + 1).padStart(2, "0")} / ${String(
        currentList.length
      ).padStart(2, "0")}`;
    }
  }

  function openLightbox(index, list, triggerEl) {
    if (!lightbox) return;
    currentList = list;
    lastTrigger = triggerEl || document.activeElement;
    showSlide(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => showSlide(currentIdx - 1));
  if (lbNext) lbNext.addEventListener("click", () => showSlide(currentIdx + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      // Clicking outside the photo frame closes; clicking on the photo itself keeps it open
      if (
        e.target === lightbox ||
        e.target.classList.contains("lightbox-stage") ||
        e.target.classList.contains("lightbox-figure")
      ) {
        closeLightbox();
      }
    });

    // Touch swipe navigation on mobile / tablet
    let touchStartX = 0;
    let touchStartY = 0;
    lightbox.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      (e) => {
        if (e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          showSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1);
        }
      },
      { passive: true }
    );
  }

  document.addEventListener("keydown", (e) => {
    if (mobileNav && mobileNav.classList.contains("open") && e.key === "Escape") {
      setMenuOpen(false);
      return;
    }
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showSlide(currentIdx - 1);
    else if (e.key === "ArrowRight") showSlide(currentIdx + 1);
  });

  /* 5. Copy Email Button -------------------------------------------------- */
  const copyBtn = document.getElementById("copy-email");
  const copyFeedback = document.getElementById("copy-feedback");
  let copyTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      try {
        await navigator.clipboard.writeText(email);
        if (copyFeedback) copyFeedback.textContent = `Copied ${email}`;
      } catch {
        const input = document.createElement("textarea");
        input.value = email;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
        if (copyFeedback) copyFeedback.textContent = `Copied ${email}`;
      }
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        if (copyFeedback) copyFeedback.textContent = "";
      }, 3000);
    });
  }

  /* 6. Subtle Scroll Reveal ----------------------------------------------- */
  const reveals = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
