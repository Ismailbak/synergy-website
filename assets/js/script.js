(function () {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".site-nav a");
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".tab-panel");
  const form = document.getElementById("waitlist-form");
  const formStatus = document.getElementById("form-status");
  const yearEl = document.getElementById("year");
  const revealEls = document.querySelectorAll(".reveal");
  const countEls = document.querySelectorAll("[data-count]");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function setHeaderState() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  }

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  function closeNav() {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
    siteNav.classList.remove("open");
    document.body.style.overflow = "";
  }

  function openNav() {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Close menu");
    siteNav.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  navToggle?.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) closeNav();
    else openNav();
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeNav();
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        const match = panel.id === `panel-${target}`;
        panel.classList.toggle("active", match);
        panel.hidden = !match;
      });
    });
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const end = Number(el.dataset.count);
        if (!end || el.dataset.animated === "true") return;
        el.dataset.animated = "true";
        let current = 0;
        const step = Math.max(1, Math.floor(end / 20));
        const timer = setInterval(() => {
          current += step;
          if (current >= end) {
            el.textContent = String(end);
            clearInterval(timer);
          } else {
            el.textContent = String(current);
          }
        }, 30);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  countEls.forEach((el) => countObserver.observe(el));

  const track = document.querySelector(".carousel-track");
  const slides = document.querySelectorAll(".slide");
  const prevBtn = document.querySelector(".carousel-btn.prev");
  const nextBtn = document.querySelector(".carousel-btn.next");
  const dotsContainer = document.querySelector(".carousel-dots");
  let activeIndex = 0;

  function goToSlide(index) {
    if (!track || !slides.length) return;
    activeIndex = (index + slides.length) % slides.length;
    const slide = slides[activeIndex];
    slide.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    slides.forEach((s, i) => s.classList.toggle("active", i === activeIndex));
    dotsContainer?.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === activeIndex);
      dot.setAttribute("aria-current", i === activeIndex ? "true" : "false");
    });
  }

  if (dotsContainer && slides.length) {
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `dot${i === 0 ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      if (i === 0) dot.setAttribute("aria-current", "true");
      dot.addEventListener("click", () => goToSlide(i));
      dotsContainer.appendChild(dot);
    });
  }

  prevBtn?.addEventListener("click", () => goToSlide(activeIndex - 1));
  nextBtn?.addEventListener("click", () => goToSlide(activeIndex + 1));

  let touchStartX = 0;
  track?.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );

  track?.addEventListener(
    "touchend",
    (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        goToSlide(activeIndex + (diff > 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  track?.addEventListener("scroll", () => {
    if (!track) return;
    const center = track.scrollLeft + track.offsetWidth / 2;
    slides.forEach((slide, i) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      if (Math.abs(center - slideCenter) < slide.offsetWidth / 2) {
        if (activeIndex !== i) {
          activeIndex = i;
          slides.forEach((s, j) => s.classList.toggle("active", j === i));
          dotsContainer?.querySelectorAll(".dot").forEach((dot, j) => {
            dot.classList.toggle("active", j === i);
          });
        }
      }
    });
  });

  function showError(name, message) {
    const input = form?.elements.namedItem(name);
    const errorEl = form?.querySelector(`[data-for="${name}"]`);
    if (input instanceof HTMLElement) input.classList.add("invalid");
    if (errorEl) errorEl.textContent = message;
  }

  function clearErrors() {
    form?.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
    form?.querySelectorAll(".error").forEach((el) => {
      el.textContent = "";
    });
  }

  function validateForm(data) {
    let valid = true;

    if (!data.name.trim()) {
      showError("name", "Please enter your name.");
      valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(data.email.trim())) {
      showError("email", "Please enter a valid email.");
      valid = false;
    }

    if (!data.city.trim()) {
      showError("city", "Please enter your city.");
      valid = false;
    }

    if (!data.role) {
      showError("role", "Please select your role.");
      valid = false;
    }

    return valid;
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();
    formStatus.textContent = "";
    formStatus.classList.remove("success");

    const data = {
      name: String(form.elements.namedItem("name")?.value || ""),
      email: String(form.elements.namedItem("email")?.value || ""),
      city: String(form.elements.namedItem("city")?.value || ""),
      role: String(form.elements.namedItem("role")?.value || ""),
    };

    if (!validateForm(data)) return;

    const submissions = JSON.parse(localStorage.getItem("synergyWaitlist") || "[]");
    submissions.push({ ...data, joinedAt: new Date().toISOString() });
    localStorage.setItem("synergyWaitlist", JSON.stringify(submissions));

    form.reset();
    formStatus.textContent = `Thanks, ${data.name.split(" ")[0]}! You're on the waitlist.`;
    formStatus.classList.add("success");
  });
})();
