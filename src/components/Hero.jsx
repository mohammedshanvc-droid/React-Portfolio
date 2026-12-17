import { useEffect, useRef, useState } from "react";
import { personal } from "../data/portfolio.js";

const headline = "MOHAMMED SHAN";

export default function Hero({ isLoaded }) {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [typedRole, setTypedRole] = useState(personal.role);

  const show3DFallback = imgError && videoError;

  // Typed effect synchronized with preloader completion
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTypedRole(personal.role);
      return;
    }
    if (!isLoaded) {
      setTypedRole("");
      return;
    }

    let i = 0;
    let intervalId = null;
    const startTimer = setTimeout(() => {
      intervalId = setInterval(() => {
        i += 1;
        setTypedRole(personal.role.slice(0, i));
        if (i >= personal.role.length) clearInterval(intervalId);
      }, 55);
    }, 320);

    return () => {
      clearTimeout(startTimer);
      clearInterval(intervalId);
    };
  }, [isLoaded]);

  // Smooth RAF-damped 3D mouse perspective motion on hero stage
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine || !heroRef.current || !stageRef.current) return;

    const hero = heroRef.current;
    const stage = stageRef.current;
    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let rafId = null;

    const loop = () => {
      curRx += (targetRx - curRx) * 0.08;
      curRy += (targetRy - curRy) * 0.08;
      stage.style.setProperty("--hrx", `${curRx.toFixed(2)}deg`);
      stage.style.setProperty("--hry", `${curRy.toFixed(2)}deg`);
      rafId = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      targetRx = -py * 12;
      targetRy = px * 14;
      stage.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      stage.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    };

    const onLeave = () => {
      targetRx = 0;
      targetRy = 0;
    };

    hero.addEventListener("mousemove", onMove, { passive: true });
    hero.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      hero.removeEventListener("mousemove", onMove);
      hero.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section id="hero" className="hero" ref={heroRef}>
      <h1 className="hero-title" aria-label={headline}>
        {headline.split("").map((ch, i) => (
          <span className="char" key={i} style={{ "--i": i }} aria-hidden="true">
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </h1>

      <figure className="hero-photo" ref={stageRef}>
        {show3DFallback && (
          <div className="hero-3d-stage" aria-hidden="true">
            <div className="hero-3d-glare" />
            <div className="hero-3d-grid" />
            <div className="hero-3d-orbit orbit-1" />
            <div className="hero-3d-orbit orbit-2" />
            <div className="hero-3d-orbit orbit-3" />
            <div className="hero-3d-core">
              <span className="hero-3d-kicker">Full Stack Architecture</span>
              <span className="hero-3d-monogram">MS</span>
              <span className="hero-3d-stack">Python · Django · FastAPI · React</span>
            </div>
            <div className="hero-3d-corner corner-tl" />
            <div className="hero-3d-corner corner-br" />
          </div>
        )}

        {!imgError && (
          <img
            src="/me.jpg"
            alt={personal.name}
            onError={() => setImgError(true)}
          />
        )}
        {!videoError && (
          <video
            className="hero-video"
            src="/me.mp4"
            poster="/me.jpg"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            onError={() => setVideoError(true)}
          />
        )}
      </figure>

      <p className="hero-badge">
        <span className="dot" />
        <span className="typed">{typedRole}</span>
        <span className="sep">·</span>
        <span>Python · Django · React</span>
      </p>

      <div className="hero-location">
        <p>
          {personal.location},
          <br />
          Open to work worldwide.
        </p>
        <svg className="globe" viewBox="0 0 48 48" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="24" cy="24" r="21" />
            <ellipse cx="24" cy="24" rx="9" ry="21" />
            <path d="M3 24h42M7 14h34M7 34h34" />
          </g>
        </svg>
      </div>
    </section>
  );
}
