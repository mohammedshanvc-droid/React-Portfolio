import { useEffect, useRef, useState } from "react";

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("loading"); // loading -> exiting -> done
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      document.documentElement.classList.add("is-loaded");
      setPhase("done");
      onCompleteRef.current?.();
      return;
    }

    document.body.style.overflow = "hidden";
    let rafId = null;
    let exitTimer = null;
    let doneTimer = null;
    let pageReady = document.readyState === "complete";

    const onWindowLoad = () => {
      pageReady = true;
    };
    window.addEventListener("load", onWindowLoad, { once: true });

    Promise.resolve(document.fonts?.ready).finally(() => {
      pageReady = true;
    });

    const start = performance.now();
    const minDuration = 950;

    const tick = (now) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / minDuration, 1);
      // Smooth quintic ease-out while holding below 94% until ready
      const eased = 1 - Math.pow(1 - raw, 3);
      const cap = pageReady ? 100 : 92;
      const next = Math.min(Math.round(eased * 100), cap);

      setProgress(next);

      if (next >= 100 && pageReady) {
        setPhase("exiting");
        document.documentElement.classList.add("is-loaded");
        document.body.style.overflow = "";

        exitTimer = setTimeout(() => {
          onCompleteRef.current?.();
        }, 250);

        doneTimer = setTimeout(() => {
          setPhase("done");
        }, 900);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      window.removeEventListener("load", onWindowLoad);
      document.body.style.overflow = "";
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`preloader ${phase === "exiting" ? "is-exiting" : ""}`}
      aria-hidden="true"
    >
      <div className="preloader-grid" />

      <div className="preloader-inner">
        <div className="preloader-top">
          <span className="preloader-tag">
            <span className="preloader-dot" />
            Portfolio // 2026
          </span>
          <span className="preloader-role">Full Stack Developer</span>
        </div>

        <div className="preloader-center">
          <div className="preloader-name-wrap">
            <span className="preloader-name">MOHAMMED SHAN</span>
          </div>
          <div className="preloader-counter">
            <span className="preloader-num">{String(progress).padStart(3, "0")}</span>
            <span className="preloader-pct">%</span>
          </div>
        </div>

        <div className="preloader-bar-wrap">
          <div className="preloader-bar-track">
            <div
              className="preloader-bar-fill"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <div className="preloader-foot">
            <span>Loading Experience</span>
            <span>Perinthalmanna, IN</span>
          </div>
        </div>
      </div>
    </div>
  );
}
