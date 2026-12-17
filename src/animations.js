import { skills } from "./data/portfolio.js";

document.documentElement.classList.add("js");

const CURSOR_TARGETS = "a, button, summary, .work-media, .card, .tag, .filter-pill";

export function initAnimations() {
  const cleanups = [];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const interactive = fine && !reduce;

  const on = (target, type, handler, options) => {
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  };

  const revealOnEnter = (els) => {
    if (!els.length) return;
    if (reduce) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );
    els.forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());
  };

  // Split section titles for masked 3D character reveal
  const titles = [...document.querySelectorAll(".section-title")];
  titles.forEach((el) => {
    const original = el.textContent;
    const words = original.split(" ");
    let index = 0;
    el.setAttribute("aria-label", original);
    el.textContent = "";
    words.forEach((word, wi) => {
      const wordEl = document.createElement("span");
      wordEl.className = "w";
      [...word].forEach((ch) => {
        const charEl = document.createElement("span");
        charEl.className = "ch";
        charEl.style.setProperty("--i", index++);
        charEl.textContent = ch;
        wordEl.appendChild(charEl);
      });
      el.appendChild(wordEl);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    el.classList.add("split");
    cleanups.push(() => {
      el.textContent = original;
      el.removeAttribute("aria-label");
      el.classList.remove("split", "is-visible");
    });
  });

  // Global reveal elements (Projects manages its own cards dynamically for filters)
  const revealEls = [
    ...document.querySelectorAll(".section-title, .card, .contact-text, .contact-list"),
  ];

  revealEls.forEach((el) => {
    el.classList.add("reveal");
    const idx = [...el.parentElement.children].indexOf(el);
    const dx = el.matches(".card") ? (idx % 2 ? 22 : -22) : 0;
    el.style.setProperty("--dx", `${dx}px`);
    el.style.setProperty("--delay", `${(idx % 3) * 0.1}s`);
  });

  revealOnEnter(revealEls);

  document.querySelectorAll(".reveal").forEach((el) => {
    el.querySelectorAll(".tag").forEach((tag, i) => tag.style.setProperty("--t", i));
  });

  // Navbar hide/show + scrolled glass border
  if (!reduce) {
    const navbar = document.querySelector(".navbar");
    if (navbar) {
      let lastY = window.scrollY;
      let ticking = false;
      const update = () => {
        const y = window.scrollY;
        navbar.classList.toggle("nav-hidden", y > lastY && y > 160);
        navbar.classList.toggle("nav-scrolled", y > 24);
        lastY = y;
        ticking = false;
      };
      on(window, "scroll", () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      }, { passive: true });
      update();
      cleanups.push(() => navbar.classList.remove("nav-hidden", "nav-scrolled"));
    }
  }

  // Top scroll progress bar
  if (!reduce) {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);
    cleanups.push(() => bar.remove());

    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    on(window, "scroll", onScroll, { passive: true });
    on(window, "resize", onScroll);
    update();
  }

  // Marquee ticker before #about
  const about = document.querySelector("#about");
  if (about && !reduce) {
    const ticker = document.createElement("div");
    ticker.className = "ticker";
    ticker.setAttribute("aria-hidden", "true");

    const row = document.createElement("div");
    row.className = "ticker-row";
    const words = [...Object.values(skills).flat(), "Available for work"];
    for (let copy = 0; copy < 2; copy++) {
      words.forEach((word) => {
        const span = document.createElement("span");
        span.textContent = word;
        const dot = document.createElement("i");
        row.append(span, dot);
      });
    }

    ticker.appendChild(row);
    about.before(ticker);
    cleanups.push(() => ticker.remove());
  }

  // Custom editorial trailing cursor ring
  if (interactive) {
    document.documentElement.classList.add("has-cursor");
    cleanups.push(() => document.documentElement.classList.remove("has-cursor"));

    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    const ring = document.createElement("div");
    ring.className = "cursor-ring";
    document.body.append(ring, dot);
    cleanups.push(() => {
      dot.remove();
      ring.remove();
    });

    let mx = 0, my = 0, rx = 0, ry = 0, raf;
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    on(window, "mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.classList.add("is-live");
      ring.classList.add("is-live");
    }, { passive: true });
    on(document, "mouseover", (e) => {
      ring.classList.toggle("is-hover", !!e.target.closest?.(CURSOR_TARGETS));
    });
    loop();
    cleanups.push(() => cancelAnimationFrame(raf));
  }

  // Magnetic pull on .btn elements
  if (interactive) {
    document.querySelectorAll(".btn").forEach((el) => {
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.2;
        const y = (e.clientY - r.top - r.height / 2) * 0.26;
        el.style.translate = `${x}px ${y}px`;
      };
      const leave = () => {
        el.style.translate = "";
      };
      on(el, "mousemove", move);
      on(el, "mouseleave", leave);
    });
  }

  // Interactive 3D tilt + cursor spotlight on About cards
  if (interactive) {
    document.querySelectorAll(".card").forEach((card) => {
      const move = (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--crx", `${(-py * 5).toFixed(2)}deg`);
        card.style.setProperty("--cry", `${(px * 6).toFixed(2)}deg`);
        card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      };
      const leave = () => {
        card.style.setProperty("--crx", "0deg");
        card.style.setProperty("--cry", "0deg");
      };
      on(card, "mousemove", move, { passive: true });
      on(card, "mouseleave", leave);
    });
  }

  // Hero scroll parallax
  if (!reduce) {
    const photo = document.querySelector(".hero-photo");
    const title = document.querySelector(".hero-title");
    let ticking = false;

    const update = () => {
      const y = Math.min(window.scrollY, 1200);
      if (photo) photo.style.translate = `0 ${y * 0.16}px`;
      if (title) title.style.translate = `0 ${y * -0.07}px`;
      ticking = false;
    };

    on(window, "scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  return () => cleanups.forEach((fn) => fn());
}
