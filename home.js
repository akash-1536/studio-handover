// Movement on the home page. Nothing here runs when the visitor asks for reduced motion.
(function () {
  const root = document.documentElement, $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  if (!root.classList.contains("motion")) return;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const bar = $(".top"), wide = matchMedia("(min-width: 62rem)");
  const open = $(".open"), why = $(".why"), what = $(".what"), how = $(".how"), track = $(".track"), room = $("#room"), lost = $(".lost"), drift = $("#drift");
  const pings = $$(".pings li"), bad = $$(".bad"), rooms = $$(".plan li"), spaces = $$(".space");

  // Materials flip over, one after another, and become the finished room.
  const MATERIALS = ["athangudi", "oxide", "teak", "kota", "loom", "terrazzo", "cane", "brass", "lam_green", "marble"];
  const cols = wide.matches ? 10 : 5, rows = wide.matches ? 6 : 9;
  const tiles = document.createElement("div");
  tiles.className = "tiles"; tiles.setAttribute("aria-hidden", "true");
  tiles.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const tile = document.createElement("div"), back = document.createElement("i"), front = document.createElement("i"), slice = document.createElement("b");
    tile.className = "tile";
    back.style.backgroundImage = `url(img/${MATERIALS[(x * 3 + y * 7) % MATERIALS.length]}.webp)`;
    Object.assign(slice.style, { width: cols * 100 + "%", height: rows * 100 + "%", left: -x * 100 + "%", top: -y * 100 + "%" });
    tile.style.animationDelay = 0.7 + (cols - x + y) * 0.1 + "s";
    front.append(slice); tile.append(back, front); tiles.append(tile);
  }
  room.append(tiles);
  Promise.all(tiles.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => tiles.remove(), () => tiles.remove());

  // The headline in the second scene lights up word by word.
  const line = $("#why-words"), text = line.textContent;
  line.setAttribute("aria-label", text);
  line.replaceChildren(...text.split(" ").flatMap((w) => { const s = document.createElement("span"); s.textContent = w; s.setAttribute("aria-hidden", "true"); return [s, " "]; }));
  const words = [...line.children];

  // How far a pinned scene has been scrolled, from 0 to 1. `still` is used when the scene isn't pinned.
  function progress(section, still) {
    const box = section.getBoundingClientRect(), pin = section.querySelector(".pin");
    const length = box.height - pin.offsetHeight;
    return length < 40 ? still : clamp((bar.offsetHeight - box.top) / length);
  }
  const light = (list, n) => list.forEach((node, i) => node.classList.toggle("on", i < n));
  const start = () => (wide.matches ? [7, 3, 7, 53] : [56, 4, 4, 4]);

  const HOLD = 0.06; // the first and last rooms stay still for a moment
  let queued = false;
  function draw() {
    queued = false;
    const a = progress(open, 0), grow = clamp(a / 0.45), ease = grow * grow * (3 - 2 * grow);
    room.style.clipPath = `inset(${start().map((n) => n * (1 - ease) + "%").join(" ")})`;
    room.firstElementChild.style.transform = `scale(${1.12 - 0.12 * ease})`;
    light(pings, Math.floor(clamp((a - 0.42) / 0.45) * 4.01));

    const b = progress(why, 1);
    light(words, Math.round(clamp(b / 0.8) * words.length));
    light(bad, Math.floor(clamp((b - 0.25) / 0.4) * 4.01));
    const fall = why.offsetHeight > innerHeight * 1.5 ? clamp((b - 0.8) / 0.2) : 0;
    lost.style.transform = `translateY(${fall * fall * 130}vh) rotate(${3 + fall * 26}deg)`;

    const sideways = track.offsetWidth > innerWidth * 1.5, c = clamp((progress(what, 0) - HOLD) / (1 - 2 * HOLD));
    track.style.transform = sideways ? `translateX(${-c * (track.offsetWidth - root.clientWidth)}px)` : "";
    spaces.forEach((space) => {
      const box = space.getBoundingClientRect();
      if (sideways ? box.left < innerWidth * 0.6 && box.right > innerWidth * 0.2 && box.top < innerHeight * 0.6 : box.top < innerHeight * 0.55) space.classList.add("in");
      const off = sideways ? box.left / innerWidth : box.top / innerHeight;
      if (Math.abs(off) < 1.2) space.style.setProperty("--shift", (off * 14).toFixed(2) + "rem");
    });

    if (how.offsetHeight > innerHeight * 1.5) light(rooms, 1 + Math.floor(clamp(progress(how, 1) / 0.85) * 4.01));
    else rooms.forEach((r) => { if (r.getBoundingClientRect().top < innerHeight * 0.75) r.classList.add("on"); });

    const d = drift.getBoundingClientRect(), seen = clamp((innerHeight - d.top) / (innerHeight + d.height));
    drift.style.transform = `translateX(${-seen * Math.max(0, drift.offsetWidth - root.clientWidth)}px)`;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  document.fonts.ready.then(queue);
  draw();

  // Jumping to a room, by keyboard or by link, scrolls the page to it.
  function goTo(space, behavior) {
    if (track.offsetWidth <= innerWidth * 1.5) return false;
    const top = what.getBoundingClientRect().top + scrollY - $(".top").offsetHeight;
    scrollTo({ top: top + (HOLD + (1 - 2 * HOLD) * spaces.indexOf(space) / (spaces.length - 1)) * (what.offsetHeight - $(".what .pin").offsetHeight), behavior });
    return true;
  }
  track.addEventListener("focusin", (event) => {
    const space = event.target.closest(".space");
    // Wait for the browser's own scroll to the focused link, or it would undo ours.
    setTimeout(() => { if (Math.abs(space.getBoundingClientRect().left) > innerWidth * 0.3) goTo(space, "instant"); }, 60);
  });
  document.addEventListener("click", (event) => { const link = event.target.closest('a[href^="#"]'), space = link && spaces.find((s) => "#" + s.id === link.getAttribute("href")); if (space && goTo(space, "smooth")) event.preventDefault(); });

  // One-time entrances
  $$(".flips li").forEach((li, i) => li.style.setProperty("--n", i));
  $$(".talk p").forEach((p, i) => p.style.setProperty("--n", i));
  const watch = new IntersectionObserver((seen) => seen.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); watch.unobserve(e.target); } }), { threshold: 0.3 });
  $$(".flips li").forEach((li) => watch.observe(li));
  $$("[data-pick]").forEach((b) => b.addEventListener("click", () => ["#wide", "#tall"].forEach((q) => { const img = $(q); img.classList.remove("swap"); void img.offsetWidth; img.classList.add("swap"); })));
})();
