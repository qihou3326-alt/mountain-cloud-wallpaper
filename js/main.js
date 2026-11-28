// 山间云海 · 主题 / 全屏 / 视差 / 粒子
(function () {
  var root = document.documentElement;
  var STORAGE_KEY = "mcw-theme";
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".theme-btn"));
  var fullscreenBtn = document.getElementById("fullscreenBtn");
  var scene = document.getElementById("scene");

  // ---- 主题：读取上次保存的，默认清晨 ----
  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* 隐私模式下忽略 */ }
  var initial = saved === "dusk" || saved === "night" ? saved : "morning";
  setTheme(initial, false);

  function setTheme(theme, save) {
    root.setAttribute("data-theme", theme);
    buttons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-theme") === theme);
    });
    if (save) {
      try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* 忽略 */ }
    }
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTheme(btn.getAttribute("data-theme"), true);
    });
  });

  // ---- 全屏 ----
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (scene.requestFullscreen) scene.requestFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
  function syncFullscreenLabel() {
    fullscreenBtn.textContent = document.fullscreenElement ? "✕ 退出全屏" : "⛶ 全屏欣赏";
  }
  fullscreenBtn.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreenLabel);
  scene.addEventListener("dblclick", function (e) {
    if (e.target.closest("button")) return;
    toggleFullscreen();
  });

  // ---- 鼠标视差：远山动得少，近山动得多 ----
  var layers = [
    { el: document.querySelector(".peaks-far"), depth: 6 },
    { el: document.querySelector(".peaks-mid"), depth: 12 },
    { el: document.querySelector(".peaks-near"), depth: 20 },
    { el: document.querySelector(".pines"), depth: 26 },
    { el: document.querySelector(".clouds"), depth: 10 }
  ].filter(function (item) { return item.el; });

  var raf = null;
  var targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  window.addEventListener("mousemove", function (e) {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });

  function tick() {
    raf = null;
    currentX += (targetX - currentX) * 0.06;
    currentY += (targetY - currentY) * 0.06;
    layers.forEach(function (item) {
      item.el.style.transform =
        "translate3d(" + (-currentX * item.depth).toFixed(2) + "px," +
        (-currentY * item.depth * 0.45).toFixed(2) + "px,0)";
    });
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      raf = requestAnimationFrame(tick);
    }
  }

  // ---- Canvas 粒子：晨光微尘 / 夜晚萤火 ----
  var canvas = document.getElementById("particles");
  var ctx = canvas.getContext("2d");
  var particles = [];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }
  function makeParticles() {
    var count = Math.min(70, Math.floor(window.innerWidth / 18));
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 0.8 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -(0.08 + Math.random() * 0.22),
        a: 0.12 + Math.random() * 0.4
      });
    }
  }
  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    var night = root.getAttribute("data-theme") === "night";
    particles.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -6) { p.y = window.innerHeight + 6; p.x = Math.random() * window.innerWidth; }
      if (p.x < -6) p.x = window.innerWidth + 6;
      if (p.x > window.innerWidth + 6) p.x = -6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = night
        ? "rgba(190, 220, 255," + p.a + ")"
        : "rgba(255, 255, 255," + p.a + ")";
      ctx.fill();
    });
    if (!reduced) requestAnimationFrame(draw);
  }

  resize();
  makeParticles();
  draw();
  window.addEventListener("resize", function () { resize(); makeParticles(); });
})();
