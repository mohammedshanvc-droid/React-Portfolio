import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { projects } from "../data/portfolio.js";

const CATEGORY_TABS = [
  { id: "all", label: "All Works" },
  { id: "fastapi", label: "FastAPI" },
  { id: "django", label: "Django" },
  { id: "frontend", label: "Frontend" },
];

const SLICE_MODES = [
  { id: "horizontal", label: "Horizontal" },
  { id: "vertical", label: "Vertical" },
  { id: "grid", label: "Mosaic" },
  { id: "none", label: "Clean" },
];

const SLICE_COUNTS = [4, 6, 8, 12];

function getGridDims(count) {
  if (count === 4) return { rows: 2, cols: 2 };
  if (count === 6) return { rows: 2, cols: 3 };
  if (count === 8) return { rows: 2, cols: 4 };
  return { rows: 3, cols: 4 };
}

function buildSlices(mode, count, imgSrc) {
  if (mode === "none" || !imgSrc) return [];

  if (mode === "horizontal") {
    return Array.from({ length: count }, (_, i) => {
      const top = Math.max(0, (i / count) * 100 - 0.25);
      const bottom = Math.max(0, 100 - ((i + 1) / count) * 100 - 0.25);
      return {
        key: `h-${count}-${i}`,
        style: {
          "--i": i,
          "--dir": i % 2 === 0 ? -1 : 1,
          backgroundImage: `url("${imgSrc}")`,
          clipPath: `inset(${top}% 0 ${bottom}% 0)`,
        },
      };
    });
  }

  if (mode === "vertical") {
    return Array.from({ length: count }, (_, i) => {
      const left = Math.max(0, (i / count) * 100 - 0.25);
      const right = Math.max(0, 100 - ((i + 1) / count) * 100 - 0.25);
      return {
        key: `v-${count}-${i}`,
        style: {
          "--i": i,
          "--dir": i % 2 === 0 ? -1 : 1,
          backgroundImage: `url("${imgSrc}")`,
          clipPath: `inset(0 ${right}% 0 ${left}%)`,
        },
      };
    });
  }

  const { rows, cols } = getGridDims(count);
  const items = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const top = Math.max(0, (r / rows) * 100 - 0.25);
      const bottom = Math.max(0, 100 - ((r + 1) / rows) * 100 - 0.25);
      const left = Math.max(0, (c / cols) * 100 - 0.25);
      const right = Math.max(0, 100 - ((c + 1) / cols) * 100 - 0.25);
      const diag = r + c;
      items.push({
        key: `g-${count}-${r}-${c}`,
        style: {
          "--i": diag,
          "--dir": diag % 2 === 0 ? -1 : 1,
          "--hx": c % 2 === 0 ? "-1" : "1",
          "--hy": r % 2 === 0 ? "-1" : "1",
          backgroundImage: `url("${imgSrc}")`,
          clipPath: `inset(${top}% ${right}% ${bottom}% ${left}%)`,
        },
      });
    }
  }
  return items;
}

function matchesCategory(project, category) {
  if (category === "all") return true;
  const techLower = project.tech.map((t) => t.toLowerCase());
  if (category === "fastapi") return techLower.some((t) => t.includes("fastapi"));
  if (category === "django") return techLower.some((t) => t.includes("django"));
  if (category === "frontend") {
    return !techLower.some((t) => t.includes("fastapi") || t.includes("django"));
  }
  return true;
}

function WorkMedia({ p, index, isVisible, sliceMode, sliceCount, onInspect }) {
  const mediaRef = useRef(null);
  const imgRef = useRef(null);
  const videoRef = useRef(null);

  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sliceActive, setSliceActive] = useState(false);

  const imgSrc = p.image ? `/projects/${p.image}` : null;
  const videoSrc = p.image ? `/projects/${p.image.replace(/\.\w+$/, ".mp4")}` : null;

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isVisible || sliceMode === "none") {
      setSliceActive(false);
      return;
    }
    if (reduce) {
      setSliceActive(true);
      return;
    }

    setSliceActive(false);
    let raf1 = null;
    let raf2 = null;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setSliceActive(true);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isVisible, sliceMode, sliceCount]);

  // RAF-damped 3D tilt + cursor spotlight
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const el = mediaRef.current;
    if (reduce || !fine || !el) return;

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let active = false;
    let rafId = null;

    const tick = () => {
      curRx += (targetRx - curRx) * 0.14;
      curRy += (targetRy - curRy) * 0.14;
      el.style.setProperty("--rx", `${curRx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${curRy.toFixed(2)}deg`);

      if (active || Math.abs(curRx) > 0.02 || Math.abs(curRy) > 0.02) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        rafId = null;
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      targetRx = -py * 10;
      targetRy = px * 11;
      el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      active = true;
      startLoop();
    };

    const onLeave = () => {
      active = false;
      targetRx = 0;
      targetRy = 0;
      startLoop();
    };

    el.addEventListener("mousemove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const play = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hasVideo || !videoRef.current || reduce) return;
    setIsPlaying(true);
    videoRef.current.play().catch(() => {});
  };

  const stop = () => {
    if (!videoRef.current) return;
    setIsPlaying(false);
    videoRef.current.pause();
  };

  const useSlices = Boolean(imgSrc && !imgFailed && sliceMode !== "none");
  const slices = useMemo(
    () => (useSlices ? buildSlices(sliceMode, sliceCount, imgSrc) : []),
    [useSlices, sliceMode, sliceCount, imgSrc]
  );

  const mediaClasses = [
    "work-media",
    useSlices ? `sliced slice-${sliceMode}` : "unsliced",
    sliceActive ? "cut-in" : "",
    !imgLoaded && !imgFailed && imgSrc ? "is-loading" : "",
    hasVideo ? "has-video" : "no-video",
    isPlaying ? "playing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={mediaClasses}
      ref={mediaRef}
      onMouseEnter={play}
      onMouseLeave={stop}
      onClick={onInspect}
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${p.title} details`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect();
        }
      }}
    >
      <div className="work-media-stage">
        <div className="work-placeholder">{p.title}</div>

        {!imgLoaded && !imgFailed && imgSrc && <div className="work-shimmer" aria-hidden="true" />}

        {imgSrc && !imgFailed && (
          <img
            ref={imgRef}
            src={imgSrc}
            alt={`${p.title} preview`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgFailed(true);
              setImgLoaded(true);
            }}
          />
        )}

        {useSlices && (
          <div
            key={`${sliceMode}-${sliceCount}`}
            className={`slice-wrap ${imgLoaded ? "is-ready" : ""}`}
            aria-hidden="true"
          >
            {slices.map((s) => (
              <span key={s.key} className="slice" style={s.style} />
            ))}
          </div>
        )}

        {videoSrc && (
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            onCanPlay={() => setHasVideo(true)}
            onError={() => setHasVideo(false)}
          />
        )}

        <div className="work-glare" aria-hidden="true" />
        <div className="work-scrim" aria-hidden="true" />

        <span className="work-index">{String(index + 1).padStart(2, "0")}</span>
        <span className="work-inspect-pill" aria-hidden="true">
          Inspect Case <span className="arrow">↗</span>
        </span>
      </div>
    </div>
  );
}

function ProjectCard({
  p,
  originalIndex,
  enterDir,
  activeTag,
  sliceMode,
  sliceCount,
  onTagClick,
  onInspect,
}) {
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setIsVisible(true);
      return;
    }

    const el = cardRef.current;
    if (!el) return;

    let raf1 = null;
    let raf2 = null;

    const triggerReveal = () => {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          triggerReveal();
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: "0px" }
    );

    io.observe(el);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      io.disconnect();
    };
  }, []);

  // Glass card cursor spotlight tracking
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const el = cardRef.current;
    if (reduce || !fine || !el) return;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--cmx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--cmy", `${((e.clientY - r.top) / r.height) * 100}%`);
    };

    el.addEventListener("mousemove", onMove, { passive: true });
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  const dx = `${enterDir * 48}px`;

  return (
    <article
      ref={cardRef}
      className={`work-item work-item-single work-reveal ${isVisible ? "is-visible" : ""}`}
      style={{ "--dx": dx, "--delay": "0s" }}
    >
      <div className="work-card-sheen" aria-hidden="true" />
      <WorkMedia
        p={p}
        index={originalIndex}
        isVisible={isVisible}
        sliceMode={sliceMode}
        sliceCount={sliceCount}
        onInspect={() => onInspect(originalIndex)}
      />

      <div className="work-body">
        <div className="work-meta">
          <span className="work-date">{p.date}</span>
          <span className="work-stack-brief">{p.tech.slice(0, 3).join(" / ")}</span>
        </div>

        <h3 onClick={() => onInspect(originalIndex)} className="work-title-trigger">
          <span>{p.title}</span>
          <span className="work-title-arrow" aria-hidden="true">↗</span>
        </h3>

        <p className="subtitle">{p.subtitle}</p>

        <div className={`work-accordion ${expanded ? "is-open" : ""}`}>
          <button
            type="button"
            className="accordion-trigger"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            <span>Key Highlights ({p.highlights.length})</span>
            <span className="accordion-icon" aria-hidden="true" />
          </button>

          <div className="accordion-panel" aria-hidden={!expanded}>
            <div className="accordion-inner">
              <ul>
                {p.highlights.map((h, hi) => (
                  <li key={h} style={{ "--hi": hi }}>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="tags">
          {p.tech.map((t, ti) => {
            const isSelected = activeTag === t;
            return (
              <button
                type="button"
                className={`tag tag-btn ${isSelected ? "is-active" : ""}`}
                key={t}
                style={{ "--t": ti }}
                onClick={() => onTagClick(t)}
                title={isSelected ? `Clear "${t}" filter` : `Filter projects by ${t}`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="project-links">
          {p.live && (
            <a href={p.live} target="_blank" rel="noreferrer" className="link-live">
              <span className="live-dot" aria-hidden="true" />
              <span>Live demo</span>
              <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          )}
          {p.github && (
            <a href={p.github} target="_blank" rel="noreferrer" className="link-repo">
              <span>GitHub</span>
              <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          )}
          <button
            type="button"
            className="link-case"
            onClick={() => onInspect(originalIndex)}
          >
            <span>Case details</span>
            <span className="link-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function ProjectModal({ projectIndex, onClose, onNavigate, onTagSelect }) {
  const project = projects[projectIndex];
  const imgSrc = project?.image ? `/projects/${project.image}` : null;

  useEffect(() => {
    if (projectIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate(1);
      if (e.key === "ArrowLeft") onNavigate(-1);
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [projectIndex, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      className="project-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="project-modal">
        <div className="modal-topbar">
          <div className="modal-index-group">
            <span className="modal-index">
              {String(projectIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </span>
            <span className="modal-date">{project.date}</span>
          </div>

          <div className="modal-nav-group">
            <button
              type="button"
              className="modal-nav-btn"
              onClick={() => onNavigate(-1)}
              aria-label="Previous project"
            >
              ←
            </button>
            <button
              type="button"
              className="modal-nav-btn"
              onClick={() => onNavigate(1)}
              aria-label="Next project"
            >
              →
            </button>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="modal-body">
          {imgSrc && (
            <div className="modal-media">
              <img src={imgSrc} alt={`${project.title} full preview`} />
            </div>
          )}

          <div className="modal-content">
            <h3 id="modal-project-title">{project.title}</h3>
            <p className="subtitle">{project.subtitle}</p>

            <div className="modal-section">
              <h4>Architecture & Highlights</h4>
              <ul>
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>

            <div className="modal-section">
              <h4>Tech Stack (Click to filter)</h4>
              <div className="tags">
                {project.tech.map((t) => (
                  <button
                    type="button"
                    key={t}
                    className="tag tag-btn"
                    onClick={() => {
                      onTagSelect(t);
                      onClose();
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              {project.live && (
                <a href={project.live} target="_blank" rel="noreferrer" className="btn primary">
                  Live Demo ↗
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noreferrer" className="btn dark">
                  View Source on GitHub ↗
                </a>
              )}
              {!project.live && !project.github && (
                <span className="modal-private-note">
                  Private / Academic Repository
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeTag, setActiveTag] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [enterDir, setEnterDir] = useState(1);
  const [sliceMode, setSliceMode] = useState("horizontal");
  const [sliceCount, setSliceCount] = useState(6);
  const [modalIndex, setModalIndex] = useState(null);
  const [displayCount, setDisplayCount] = useState(projects.length);
  const displayCountRef = useRef(projects.length);
  displayCountRef.current = displayCount;

  const tabsRef = useRef(null);
  const indicatorRef = useRef(null);
  const sliceTabsRef = useRef(null);
  const sliceIndicatorRef = useRef(null);

  const filteredProjects = useMemo(() => {
    return projects
      .map((p, idx) => ({ p, originalIndex: idx }))
      .filter(({ p }) => {
        if (activeTag) return p.tech.includes(activeTag);
        return matchesCategory(p, activeCategory);
      });
  }, [activeCategory, activeTag]);

  const safeIndex = Math.min(activeIndex, Math.max(filteredProjects.length - 1, 0));
  const currentItem = filteredProjects[safeIndex] || null;
  const totalFiltered = filteredProjects.length;

  // Smooth rolling count micro-interaction
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = filteredProjects.length;
    if (reduce) {
      setDisplayCount(target);
      return;
    }

    const startVal = displayCountRef.current;
    if (startVal === target) return;

    const startTime = performance.now();
    const duration = 420;
    let rafId = null;

    const step = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayCount(Math.round(startVal + (target - startVal) * eased));
      if (p < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [filteredProjects.length]);

  const syncPill = useCallback((container, indicator, selector) => {
    if (!container || !indicator) return;
    const activeBtn = container.querySelector(selector);
    if (!activeBtn) {
      indicator.style.opacity = "0";
      return;
    }
    indicator.style.opacity = "1";
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
  }, []);

  const updateIndicators = useCallback(() => {
    syncPill(tabsRef.current, indicatorRef.current, ".filter-pill.is-active");
    syncPill(sliceTabsRef.current, sliceIndicatorRef.current, ".slice-pill.is-active");
  }, [syncPill]);

  useEffect(() => {
    updateIndicators();
    Promise.resolve(document.fonts?.ready).then(updateIndicators);
    window.addEventListener("resize", updateIndicators);
    return () => window.removeEventListener("resize", updateIndicators);
  }, [activeCategory, activeTag, sliceMode, updateIndicators]);

  const handleCategoryChange = (catId) => {
    setActiveTag(null);
    setActiveCategory(catId);
    setEnterDir(1);
    setActiveIndex(0);
  };

  const handleTagClick = (tag) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
    setEnterDir(1);
    setActiveIndex(0);
  };

  const handleNext = () => {
    if (totalFiltered <= 1) return;
    setEnterDir(1);
    setActiveIndex((prev) => (prev + 1) % totalFiltered);
  };

  const handlePrev = () => {
    if (totalFiltered <= 1) return;
    setEnterDir(-1);
    setActiveIndex((prev) => (prev - 1 + totalFiltered) % totalFiltered);
  };

  const handleJumpTo = (idx) => {
    if (idx === safeIndex) return;
    setEnterDir(idx > safeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  const handleNavigateModal = useCallback((delta) => {
    setModalIndex((prev) => {
      if (prev === null) return null;
      return (prev + delta + projects.length) % projects.length;
    });
  }, []);

  return (
    <section id="projects" className="section projects-glass-section">
      <div className="projects-glass-backdrop" aria-hidden="true">
        <div className="projects-grid-lines" />
        <div className="projects-orb orb-a" />
        <div className="projects-orb orb-b" />
      </div>

      <div className="section-head">
        <h2 className="section-title">Projects</h2>
        <p className="section-count">
          <span className="count-num">{String(safeIndex + 1).padStart(2, "0")}</span>
          {" / "}
          <span>{String(displayCount).padStart(2, "0")}</span>{" "}
          {displayCount === 1 ? "selected work" : "selected works"}
        </p>
      </div>

      <div className="projects-controls">
        <div className="projects-controls-left">
          <div className="filter-bar" ref={tabsRef} role="tablist" aria-label="Filter projects by category">
            <span className="filter-indicator" ref={indicatorRef} aria-hidden="true" />
            {CATEGORY_TABS.map((tab) => {
              const count = projects.filter((p) => matchesCategory(p, tab.id)).length;
              const isActive = !activeTag && activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`filter-pill ${isActive ? "is-active" : ""}`}
                  onClick={() => handleCategoryChange(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="filter-count">{count}</span>
                </button>
              );
            })}
          </div>

          {activeTag && (
            <div className="active-tag-chip">
              <span>Stack filter: <strong>{activeTag}</strong></span>
              <button
                type="button"
                onClick={() => {
                  setActiveTag(null);
                  setActiveIndex(0);
                }}
                aria-label={`Remove ${activeTag} filter`}
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <div className="slice-controls" role="group" aria-label="Project image slice options">
          <span className="slice-label">Slice</span>
          <div className="slice-mode-bar" ref={sliceTabsRef}>
            <span className="slice-mode-indicator" ref={sliceIndicatorRef} aria-hidden="true" />
            {SLICE_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`slice-pill ${sliceMode === mode.id ? "is-active" : ""}`}
                onClick={() => setSliceMode(mode.id)}
                aria-pressed={sliceMode === mode.id}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {sliceMode !== "none" && (
            <div className="slice-count-bar" role="group" aria-label="Number of slices">
              {SLICE_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className={`slice-count-btn ${sliceCount === cnt ? "is-active" : ""}`}
                  onClick={() => setSliceCount(cnt)}
                  aria-pressed={sliceCount === cnt}
                  title={`${cnt} slices`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {currentItem && (
        <div className="work-showcase">
          <div className="work-grid work-grid-single">
            <ProjectCard
              key={`${currentItem.p.title}-${activeCategory}-${activeTag || "none"}`}
              p={currentItem.p}
              originalIndex={currentItem.originalIndex}
              enterDir={enterDir}
              activeTag={activeTag}
              sliceMode={sliceMode}
              sliceCount={sliceCount}
              onTagClick={handleTagClick}
              onInspect={setModalIndex}
            />
          </div>

          <div className="projects-pager" role="navigation" aria-label="Project slide navigation">
            <button
              type="button"
              className="pager-btn pager-prev"
              onClick={handlePrev}
              disabled={totalFiltered <= 1}
              aria-label="Previous project"
            >
              <span className="pager-arrow" aria-hidden="true">←</span>
              <span>Previous</span>
            </button>

            <div className="pager-steps" role="tablist" aria-label="Jump to project">
              {filteredProjects.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.p.title}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`pager-step ${isActive ? "is-active" : ""}`}
                    onClick={() => handleJumpTo(idx)}
                    title={item.p.title}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="pager-btn pager-next"
              onClick={handleNext}
              disabled={totalFiltered <= 1}
              aria-label="Next project"
            >
              <span>Next Project</span>
              <span className="pager-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      <ProjectModal
        projectIndex={modalIndex}
        onClose={() => setModalIndex(null)}
        onNavigate={handleNavigateModal}
        onTagSelect={(t) => {
          setActiveTag(t);
          setActiveIndex(0);
        }}
      />
    </section>
  );
}
