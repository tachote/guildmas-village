const village = document.querySelector("#village");
const canvas = village.querySelector(".snow");
const ctx = canvas.getContext("2d");
const shake = document.querySelector("#shake");
const hint = document.querySelector("#shake-hint");
const status = document.querySelector("#shake-status");
const toggle = document.querySelector("#motion-toggle");
const characters = village.querySelectorAll(".ginger-hop");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
const random = (min, max) => min + Math.random() * (max - min);

let width, height;
let frame = 0;
let lastTime = 0;
let paused = false;
let motionOff = preference.matches;
let pointer = null;
let hop;
let flakes = [];
let sparks = [];

function draw() {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fff4ec";
  for (const { x, y, size, alpha } of flakes) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const { x, y, size, life } of sparks) {
    ctx.globalAlpha = Math.min(.93, life * 2);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function resize() {
  const { width: w, height: h } = village.getBoundingClientRect();
  if (w === width && h === height) return;
  width = w;
  height = h;
  if (!ctx) return;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  flakes = Array.from({ length: Math.round(Math.min(172, 45 + width * .085)) }, () => ({
    x: random(0, width), y: random(0, height), size: random(.55, 2),
    speed: random(.43, 1.4), alpha: random(.23, .78), phase: random(0, Math.PI * 2)
  }));
  draw();
}

function tick(now) {
  const step = Math.min(2, (now - (lastTime || now)) / (1000 / 60));
  lastTime = now;
  for (const flake of flakes) {
    let dx = .18 + Math.sin(now * .00083 + flake.phase) * .32;
    let dy = flake.speed;
    if (pointer) {
      const x = flake.x - pointer.x;
      const y = flake.y - pointer.y;
      const distance = Math.hypot(x, y);
      if (distance > 0 && distance < 115) {
        const push = 4.2 * (1 - distance / 115);
        dx += x / distance * push;
        dy += y / distance * push;
      }
    }
    flake.x += dx * step;
    flake.y += dy * step;
    if (flake.x > width + 4) flake.x = -4;
    if (flake.x < -4) flake.x = width + 4;
    if (flake.y > height + 4) {
      flake.y = -4;
      flake.x = random(0, width);
    }
  }
  for (const spark of sparks) {
    spark.x += spark.vx * step;
    spark.y += spark.vy * step;
    spark.vx *= Math.pow(.965, step);
    spark.vy += .055 * step;
    spark.life -= .018 * step;
  }
  sparks = sparks.filter(spark => spark.life > 0);
  draw();
  frame = requestAnimationFrame(tick);
}

function syncMotion() {
  motionOff = preference.matches || paused;
  toggle.hidden = preference.matches;
  toggle.textContent = paused ? "Resume motion" : "Pause motion";
  village.toggleAttribute("data-still", motionOff);
  hint.textContent = "Or tap anywhere in the village";
  if (motionOff) {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    pointer = null;
    sparks = [];
    hop?.cancel();
    draw();
  } else if (!frame && ctx) {
    frame = requestAnimationFrame(tick);
  }
}

function point(event) {
  const rect = village.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function shakeVillage(origin) {
  if (motionOff) {
    hint.textContent = "Snow globe shaken · motion off";
    status.textContent = "Snow globe shaken. Motion is off.";
    return;
  }
  const character = Array.from(characters).find(el => el.getBoundingClientRect().width > 0);
  if (character) {
    hop?.cancel();
    hop = character.animate([
      { transform: "translateY(0)", offset: 0 },
      { transform: "translateY(-26px)", offset: .45, easing: "cubic-bezier(.55, 0, .95, .7)" },
      { transform: "translateY(0)", offset: 1 }
    ], { duration: 530, easing: "ease-out" });
  }
  if (ctx) {
    sparks = Array.from({ length: 64 }, () => {
      const angle = random(0, Math.PI * 2);
      const speed = random(.8, 6.5);
      return {
        ...origin, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.4,
        size: random(.85, 2.6), life: random(.61, 1.12)
      };
    });
  }
  status.textContent = "Snow scattered. The gingerbread villager hopped!";
}

shake.addEventListener("click", () => shakeVillage({ x: width * .5, y: height * .65 }));
toggle.addEventListener("click", () => {
  paused = !paused;
  syncMotion();
});
village.addEventListener("click", event => {
  if (!event.target.closest("button") && getSelection()?.type !== "Range") shakeVillage(point(event));
});
village.addEventListener("pointermove", event => {
  if (!motionOff && event.pointerType !== "touch") pointer = point(event);
});
village.addEventListener("pointerleave", () => { pointer = null; });
preference.addEventListener("change", syncMotion);
new ResizeObserver(resize).observe(village);
resize();
syncMotion();
shake.hidden = hint.hidden = false;
