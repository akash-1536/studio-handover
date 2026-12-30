// Movement on the services page. Nothing here runs when the visitor asks for reduced motion.
(function () {
  const root = document.documentElement, $$ = (q) => [...document.querySelectorAll(q)];
  if (!root.classList.contains("motion")) return;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const doors = $$(".doorway"), floors = $$(".band > .floor");

  // Doors open, and floors slide, as the visitor scrolls each room into view.
  let queued = false;
  function draw() {
    queued = false;
    doors.forEach((door) => {
      const box = door.getBoundingClientRect();
      if (box.height) door.style.setProperty("--open", clamp((innerHeight * 0.85 - box.top) / (innerHeight * 0.6)).toFixed(3));
    });
    floors.forEach((floor) => {
      const top = floor.parentElement.getBoundingClientRect().bottom;
      if (top > 0 && top < innerHeight * 2) floor.style.setProperty("--shift", ((top / innerHeight - 0.5) * 12).toFixed(2) + "rem");
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  $$(".try").forEach((d) => d.addEventListener("toggle", queue));
  draw();

  const watch = new IntersectionObserver((seen) => seen.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); watch.unobserve(e.target); } }), { threshold: 0.4 });
  $$(".lines li").forEach((li) => watch.observe(li));
})();
