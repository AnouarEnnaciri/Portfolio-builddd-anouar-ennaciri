(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const menuBtn = document.getElementById("menu-btn");
  const nav = document.getElementById("primary-nav");
  const desktop = window.matchMedia("(min-width: 900px)");

  /* ---------- mobile menu ---------- */

  function setMenu(open) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        menuBtn.getAttribute("aria-expanded") === "true" &&
        !nav.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    desktop.addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- header border once the page scrolls ---------- */

  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- current section in the navigation ---------- */

  const navLinks = nav ? Array.from(nav.querySelectorAll('ul a[href^="#"]')) : [];
  const tracked = navLinks
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && tracked.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    tracked.forEach((section) => observer.observe(section));

    const hero = document.getElementById("top");
    if (hero) {
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive("");
        },
        { rootMargin: "-45% 0px -50% 0px" }
      ).observe(hero);
    }
  }

  /* ---------- experience highlight ---------- */

  const role = document.querySelector(".role");
  if (role) {
    if ("IntersectionObserver" in window) {
      const seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          role.classList.add("is-seen");
          seen.disconnect();
        },
        { threshold: 0.25 }
      );
      seen.observe(role);
    } else {
      role.classList.add("is-seen");
    }
  }

  /* ---------- screenshot and video viewer ---------- */

  const viewer = document.getElementById("viewer");
  const media = document.getElementById("viewer-media");
  const caption = document.getElementById("viewer-caption");
  let lastTrigger = null;

  function openViewer(node, text, label) {
    if (!viewer || typeof viewer.showModal !== "function") return false;
    media.replaceChildren(node);
    caption.replaceChildren();
    if (text) caption.append(text);
    viewer.setAttribute("aria-label", label);
    viewer.showModal();
    return true;
  }

  function closeViewer() {
    if (viewer && viewer.open) viewer.close();
  }

  if (viewer) {
    viewer.addEventListener("close", () => {
      const video = media.querySelector("video");
      if (video) video.pause();
      media.replaceChildren();
      if (lastTrigger) lastTrigger.focus();
    });

    viewer.addEventListener("click", (event) => {
      if (event.target === viewer || event.target.closest("[data-close]")) closeViewer();
    });
  }

  document.querySelectorAll("[data-viewer]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const source = trigger.querySelector("img");
      const img = new Image();
      img.src = trigger.dataset.viewer;
      img.alt = source ? source.alt : "";
      if (trigger.dataset.viewerW) img.width = Number(trigger.dataset.viewerW);
      if (trigger.dataset.viewerH) img.height = Number(trigger.dataset.viewerH);
      const full = document.createElement("a");
      full.href = trigger.dataset.viewer;
      full.textContent = "Open full size";
      full.target = "_blank";
      full.rel = "noopener";
      const text = document.createDocumentFragment();
      text.append((trigger.dataset.caption || "") + " ", full, ".");

      lastTrigger = trigger;
      if (!openViewer(img, text, "Enlarged screenshot")) {
        window.open(trigger.dataset.viewer, "_blank", "noopener");
      }
    });
  });

  document.querySelectorAll("[data-video]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const video = document.createElement("video");
      video.src = trigger.dataset.video;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (trigger.dataset.poster) video.poster = trigger.dataset.poster;
      video.setAttribute("aria-label", trigger.dataset.caption || "Project demonstration video");

      const fallback = document.createElement("a");
      fallback.href = trigger.dataset.video;
      fallback.textContent = "Open the video file";
      fallback.target = "_blank";
      fallback.rel = "noopener";
      const text = document.createDocumentFragment();
      text.append((trigger.dataset.caption || "") + " ", fallback, ".");

      lastTrigger = trigger;
      if (openViewer(video, text, "Demonstration video")) {
        video.play().catch(() => {});
      } else {
        window.open(trigger.dataset.video, "_blank", "noopener");
      }
    });
  });

  /* ---------- footer year ---------- */

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
