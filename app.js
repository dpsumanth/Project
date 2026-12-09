(function () {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const canvas = document.getElementById("particles");
  const tiltTarget = document.querySelector("[data-tilt]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Apply saved theme immediately
  function applyTheme(theme) {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
      if (themeToggle) themeToggle.textContent = "🌙";
    } else {
      root.removeAttribute("data-theme");
      if (themeToggle) themeToggle.textContent = "☀️";
    }
  }

  const savedTheme = localStorage.getItem("site-theme") || "dark";
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      localStorage.setItem("site-theme", nextTheme);
      applyTheme(nextTheme);
    });
  }

  // Cursor spotlight & optional 3D card tilt
  window.addEventListener("pointermove", (e) => {
    root.style.setProperty("--mouse-x", `${e.clientX}px`);
    root.style.setProperty("--mouse-y", `${e.clientY}px`);

    if (tiltTarget && !reducedMotion) {
      const xRatio = (e.clientX / window.innerWidth - 0.5) * 2;
      const yRatio = (e.clientY / window.innerHeight - 0.5) * 2;
      tiltTarget.style.transform = `perspective(1000px) rotateX(${(-yRatio * 3.5).toFixed(2)}deg) rotateY(${(xRatio * 3.5).toFixed(2)}deg)`;
    }
  });

  window.addEventListener("pointerleave", () => {
    if (tiltTarget) tiltTarget.style.transform = "";
  });

  // Ambient & celebratory particles
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const palette = ["#6366f1", "#06b6d4", "#ec4899", "#a855f7", "#38bdf8"];
  const ambientParticles = [];
  const burstParticles = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbient() {
    ambientParticles.length = 0;
    const count = Math.min(45, Math.floor((window.innerWidth * window.innerHeight) / 28000));
    for (let i = 0; i < count; i++) {
      ambientParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.8,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.45 + 0.15,
        color: palette[i % palette.length]
      });
    }
  }

  window.spawnBurst = function (x, y, count) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2.5;
      burstParticles.push({
        x,
        y,
        r: Math.random() * 3.5 + 1.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        alpha: 1,
        decay: Math.random() * 0.02 + 0.014,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  };

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (const p of ambientParticles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (!reducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  resizeCanvas();
  initAmbient();
  animate();

  window.addEventListener("resize", () => {
    resizeCanvas();
    initAmbient();
  });
})();
