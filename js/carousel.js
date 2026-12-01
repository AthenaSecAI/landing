/* ==========================================================
   Features carousel
   Scrolling the page turns the cards like a curved carousel.
   Tweak the 4 numbers below to change how it feels.
   ========================================================== */
const CAROUSEL = {
  step: 22,      // degrees between neighbouring cards (bigger = more curved)
  spacing: 1.08, // distance between cards as a fraction of card width
  start: 0.04,   // fraction of the scroll spent on the first card
  end: 0.92,     // fraction of the scroll after which the last card is held
};

(() => {
  const section = document.getElementById("features");
  const stage = section && section.querySelector(".carousel-stage");
  const cards = section ? [...section.querySelectorAll(".fcard")] : [];
  if (!stage || cards.length < 2) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n = cards.length;
  const dotsBox = section.querySelector(".dots");
  const dots = [];
  let cardW = cards[0].offsetWidth;
  let target = 0, current = 0, raf = 0;

  // dots under the heading (click one to jump to that feature)
  if (dotsBox) {
    cards.forEach((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Feature ${i + 1}`);
      b.addEventListener("click", () => goTo(i));
      dotsBox.appendChild(b);
      dots.push(b);
    });
  }
  cards.forEach((c, i) => c.addEventListener("click", () => goTo(i)));

  function goTo(i) {
    const top = section.getBoundingClientRect().top + window.scrollY;
    const scrollable = section.offsetHeight - stage.offsetHeight;
    const p = CAROUSEL.start + (i / (n - 1)) * (CAROUSEL.end - CAROUSEL.start);
    window.scrollTo({ top: top + p * scrollable, behavior: reduce ? "auto" : "smooth" });
  }

  function render(f) {
    const stepRad = (CAROUSEL.step * Math.PI) / 180;
    const R = (CAROUSEL.spacing * cardW) / Math.sin(stepRad);   // radius of the curve
    cards.forEach((card, i) => {
      const d = i - f, ad = Math.abs(d);
      const a = Math.max(-1.4, Math.min(1.4, d * stepRad));
      const x = R * Math.sin(a);
      const z = R * (Math.cos(a) - 1);
      const scale = 1 + 0.05 * Math.max(0, 1 - ad);
      const opacity = Math.max(0, 1 - Math.max(0, ad - 1.2) * 0.45);
      card.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${(-a * 180) / Math.PI}deg) scale(${scale})`;
      card.style.opacity = opacity;
      card.style.visibility = opacity < 0.02 ? "hidden" : "visible";
      card.style.zIndex = Math.round(100 - ad * 10);
      card.classList.toggle("is-active", ad < 0.5);
    });
    dots.forEach((b, i) => b.classList.toggle("on", i === Math.round(f)));
  }

  function readScroll() {
    const scrollable = section.offsetHeight - stage.offsetHeight;
    const p = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / scrollable));
    const q = Math.min(1, Math.max(0, (p - CAROUSEL.start) / (CAROUSEL.end - CAROUSEL.start)));
    target = q * (n - 1);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    current += (target - current) * (reduce ? 1 : 0.12);   // glide towards the target
    if (Math.abs(target - current) < 0.001) current = target;
    render(current);
    raf = current === target ? 0 : requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", () => { cardW = cards[0].offsetWidth; readScroll(); });
  readScroll();
  render(current);
})();
