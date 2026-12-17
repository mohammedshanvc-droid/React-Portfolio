const SLICES = 6;

export function initSlices() {
  const cleanups = [];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return () => {};

  const sliced = [];

  document.querySelectorAll("#projects .work-media").forEach((media) => {
    const img = media.querySelector(":scope > img");
    const src = img?.getAttribute("src");
    if (!src) return;

    const wrap = document.createElement("div");
    wrap.className = "slice-wrap";
    wrap.setAttribute("aria-hidden", "true");

    for (let i = 0; i < SLICES; i++) {
      const top = Math.max(0, (i / SLICES) * 100 - 0.2);
      const bottom = Math.max(0, 100 - ((i + 1) / SLICES) * 100 - 0.2);

      const slice = document.createElement("span");
      slice.className = "slice";
      slice.style.setProperty("--i", i);
      slice.style.setProperty("--dir", i % 2 === 0 ? -1 : 1);
      slice.style.backgroundImage = `url("${src}")`;
      slice.style.clipPath = `inset(${top}% 0 ${bottom}% 0)`;
      wrap.appendChild(slice);
    }

    media.appendChild(wrap);
    media.classList.add("sliced");
    sliced.push(media);

    cleanups.push(() => {
      wrap.remove();
      media.classList.remove("sliced", "cut-in");
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("cut-in");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  sliced.forEach((media) => io.observe(media));
  cleanups.push(() => io.disconnect());

  return () => cleanups.forEach((fn) => fn());
}