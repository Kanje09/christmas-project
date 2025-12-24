// MERRY CHRISTMAS page script
// - Live date & time
// - Canvas snowfall (auto-start on load)
// - Tree lights turn on (auto) with gentle twinkle
// - Respects prefers-reduced-motion (won't auto animate if user requested reduced motion)

// DOM
const datetimeEl = document.getElementById("datetime");
const canvas = document.getElementById("snow-canvas");
const bulbs = Array.from(document.querySelectorAll(".bulb"));
const prefersReduced = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// ----- Live date & time -----
function updateDateTime() {
  const now = new Date();
  // show date + time in a compact friendly format
  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  datetimeEl.textContent = `${dateStr} — ${timeStr}`;
}
setInterval(updateDateTime, 1000);
updateDateTime();

// ----- Snowfall on canvas -----
let ctx,
  w,
  h,
  flakes = [],
  flakeCount = 90,
  animId;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
}
function initFlakes() {
  flakes = [];
  for (let i = 0; i < flakeCount; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 3.5,
      speed: 0.3 + Math.random() * 1.2,
      drift: (Math.random() - 0.5) * 0.7,
      opacity: 0.4 + Math.random() * 0.6,
    });
  }
}
function drawSnow() {
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let f of flakes) {
    ctx.beginPath();
    ctx.globalAlpha = f.opacity;
    ctx.moveTo(f.x, f.y);
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function stepSnow() {
  for (let f of flakes) {
    f.y += f.speed;
    f.x += f.drift + Math.sin((f.y + f.r) * 0.01) * 0.3;
    if (f.y - f.r > h) {
      f.y = -10 - Math.random() * 30;
      f.x = Math.random() * w;
    }
  }
}
function animateSnow() {
  stepSnow();
  drawSnow();
  animId = requestAnimationFrame(animateSnow);
}
function startSnow() {
  if (!canvas) return;
  resizeCanvas();
  initFlakes();
  cancelAnimationFrame(animId);
  animateSnow();
}
function stopSnow() {
  cancelAnimationFrame(animId);
  if (ctx) ctx.clearRect(0, 0, w, h);
}

/* handle resize */
window.addEventListener("resize", () => {
  // small debounce
  clearTimeout(window._snowResizeTimer);
  window._snowResizeTimer = setTimeout(() => {
    if (!prefersReduced) {
      resizeCanvas();
      initFlakes();
    }
  }, 120);
});

// ----- Tree lights -----
// Turn lights on with little random delays to feel natural
function lightUpTree() {
  bulbs.forEach((b, i) => {
    const delay = 120 + Math.random() * 900; // ms
    setTimeout(() => {
      b.classList.add("lit");
      // optionally give a small individual pulse (temporary)
      b.animate(
        [
          {
            transform: "translate(-50%,-50%) scale(0.9)",
            boxShadow: "0 2px 6px rgba(0,0,0,0.5)",
          },
          {
            transform: "translate(-50%,-50%) scale(1.12)",
            boxShadow: "0 12px 36px rgba(0,0,0,0.35)",
          },
          { transform: "translate(-50%,-50%) scale(1.02)" },
        ],
        { duration: 800, easing: "ease-out" }
      );
    }, delay);
  });
}

// If user prefers reduced motion, do not auto start snow or lights; instead set a static presentation
function staticPresentation() {
  // make bulbs visible but static and subtle
  bulbs.forEach((b) => {
    b.classList.add("lit");
    b.style.animation = "none";
    b.style.transition = "none";
  });
  // draw a few static snow dots once
  resizeCanvas();
  initFlakes();
  drawSnow();
}

// ----- Auto-start behavior on load -----
window.addEventListener("DOMContentLoaded", () => {
  if (prefersReduced) {
    // keep motion minimal for accessibility
    staticPresentation();
    return;
  }

  // gentle delay to let the page paint then start animations
  setTimeout(() => {
    startSnow();
    lightUpTree();
  }, 550);
});

// cleanup on unload
window.addEventListener("pagehide", () => {
  stopSnow();
});
window.addEventListener("beforeunload", () => {
  stopSnow();
});

const audio = document.querySelector("audio");
document.addEventListener("click", startAudio);
document.addEventListener("keydown", startAudio);
audio.loop = true;

function startAudio() {
  audio.play().catch(() => {});
  document.removeEventListener("click", startAudio);
  document.removeEventListener("keydown", startAudio);
}
