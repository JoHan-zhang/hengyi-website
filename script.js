/* ============================================
   重庆万锂恒一科技有限公司 · 官网交互
   ============================================ */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ---------- 1. 导航栏滚动状态 ---------- */
  const header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- 2. 移动端菜单 ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function () {
      const open = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // 点击菜单项后自动收起
    mainNav.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 3. 滚动渐入动画 ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el, i) {
      // 同一父容器内的卡片做错峰延迟
      const siblings = el.parentElement ? el.parentElement.querySelectorAll(":scope > .reveal") : [];
      if (siblings.length > 1) {
        el.style.transitionDelay = (Array.prototype.indexOf.call(siblings, el) % 6) * 70 + "ms";
      }
      revealObserver.observe(el);
    });
  } else {
    // 降级：不支持观察器时直接显示
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- 4. 导航高亮当前页面 ---------- */
  // 多页面站点：当前页高亮由各页面 HTML 中的 .active 静态设定，
  // 这里根据 body 的 data-page 兜底设置一次。
  const currentPage = document.body.getAttribute("data-page");
  if (currentPage) {
    document.querySelectorAll(".nav-link").forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-nav") === currentPage);
    });
  }

  /* ---------- 5. 数字递增动画 ---------- */
  const counters = document.querySelectorAll(".count-up");
  function animateCount(el) {
    const target = parseFloat(el.getAttribute("data-target")) || 0;
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1400;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window && counters.length) {
    const countObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = (el.getAttribute("data-target") || "0") + (el.getAttribute("data-suffix") || "");
    });
  }

  /* ---------- 6. 联系表单（占位，不发起真实请求） ---------- */
  const form = document.getElementById("contactForm");
  const toastMask = document.getElementById("toastMask");
  const toastMsg = document.getElementById("toastMsg");
  const toastClose = document.getElementById("toastClose");

  // 显示自定义提示弹窗（替代 alert，兼容 iframe 预览环境）
  function showToast(message, isSuccess) {
    if (!toastMask) return;
    if (toastMsg) toastMsg.textContent = message;
    const box = toastMask.querySelector(".toast-box");
    if (box) box.classList.toggle("toast-error", !isSuccess);
    toastMask.classList.add("show");
    toastMask.setAttribute("aria-hidden", "false");
  }
  function hideToast() {
    if (!toastMask) return;
    toastMask.classList.remove("show");
    toastMask.setAttribute("aria-hidden", "true");
  }
  if (toastClose) toastClose.addEventListener("click", hideToast);
  if (toastMask) toastMask.addEventListener("click", function (e) {
    if (e.target === toastMask) hideToast();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hideToast();
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      // 简单必填校验
      const required = form.querySelectorAll("[required]");
      let valid = true;
      required.forEach(function (field) {
        if (!field.value.trim()) valid = false;
      });
      if (!valid) {
        showToast("请填写完整必填信息后再提交。", false);
        return;
      }
      showToast("提交成功，请耐心等待，我们会尽快与您联系！", true);
      form.reset();
    });
  }

  /* ---------- 7. 返回顶部 ---------- */
  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 500) backToTop.classList.add("show");
      else backToTop.classList.remove("show");
    }, { passive: true });
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 8. 产品图：缩略图切换主图 + 点击放大 ---------- */
  const mainImg = document.querySelector(".product-main-img img");
  const thumbs = document.querySelectorAll(".product-thumbs .thumb");
  if (mainImg && thumbs.length) {
    thumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        mainImg.src = thumb.src;
        thumbs.forEach(function (t) { t.classList.remove("active"); });
        thumb.classList.add("active");
      });
    });
  }
  // 图片灯箱：点击主图/报告图放大
  const zoomImgs = document.querySelectorAll(".product-main-img img, .report-item img, .product-showcase-img img");
  if (zoomImgs.length) {
    const overlay = document.createElement("div");
    overlay.className = "img-lightbox";
    overlay.innerHTML = '<span class="lightbox-close">&times;</span><img>';
    document.body.appendChild(overlay);
    const boxImg = overlay.querySelector("img");
    zoomImgs.forEach(function (img) {
      img.style.cursor = "zoom-in";
      img.addEventListener("click", function () {
        boxImg.src = img.src;
        overlay.classList.add("show");
      });
    });
    overlay.addEventListener("click", function () { overlay.classList.remove("show"); });
  }

  /* ---------- 9. HY 核心：小球漂浮 + 点击分裂 ---------- */
  (function initParticleSplit() {
    const wrap = document.getElementById("heroVisual");
    const canvas = document.getElementById("particleCanvas");
    if (!wrap || !canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");

    let W = 0, H = 0, dpr = 1;
    let particles = [];
    let raf = null;
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COLORS = ["#00d4ff", "#0a66ff", "#7ec8ff", "#ffffff"];
    const CORE_R = 65; // 核心球半径（与 CSS 130px 对应，会按缩放调整）

    function resize() {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // 生成一个轨道小球
    function makeBall() {
      const cx = W / 2, cy = H / 2;
      const coreRadius = Math.min(W, H) * 0.142; // 核心边缘
      const maxRadius = Math.min(W, H) * 0.47;   // 最外圈
      const r = 2 + Math.random() * 3.2;
      const dist = coreRadius + 14 + Math.random() * (maxRadius - coreRadius - 24);
      const angle = Math.random() * Math.PI * 2;
      return {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        cx: cx, cy: cy, dist: dist, angle: angle,
        speed: (0.0016 + Math.random() * 0.0022) * (Math.random() < 0.5 ? 1 : -1),
        r: r, baseR: r,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: .55 + Math.random() * .45,
        state: "orbit", // orbit | split
        vx: 0, vy: 0, life: 1
      };
    }

    function seed() {
      particles = [];
      const count = 26;
      for (let i = 0; i < count; i++) particles.push(makeBall());
    }

    // 点击：把点击点附近的小球分裂成多个碎片
    function splitAt(px, py) {
      const radius = Math.min(W, H) * 0.34;
      let splitAny = false;
      particles.slice().forEach(function (ball) {
        if (ball.state !== "orbit") return;
        const dx = ball.x - px, dy = ball.y - py;
        if (dx * dx + dy * dy > radius * radius) return;
        splitAny = true;
        // 移除原球
        particles.splice(particles.indexOf(ball), 1);
        // 分裂成 4~6 个碎片
        const n = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const a = (Math.PI * 2 / n) * i + Math.random() * .5;
          const sp = 1.6 + Math.random() * 3.2;
          particles.push({
            x: ball.x, y: ball.y,
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            r: Math.max(1.5, ball.baseR * (.45 + Math.random() * .35)),
            color: ball.color,
            alpha: 1, state: "split", life: 1
          });
        }
      });
      // 若点击处没有球，也在该点生成一个小型爆裂
      if (!splitAny) {
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 / 8) * i;
          const sp = 1.5 + Math.random() * 2.5;
          particles.push({
            x: px, y: py,
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            r: 2 + Math.random() * 2,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            alpha: 1, state: "split", life: 1
          });
        }
      }
      // 点击波纹
      ripples.push({ x: px, y: py, r: 4, alpha: .8 });
    }

    const ripples = [];

    function drawBall(p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.r * 3.5;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;

      // 轨道小球：绕核心缓慢公转
      particles.forEach(function (p) {
        if (p.state === "orbit") {
          p.angle += p.speed;
          p.x = cx + Math.cos(p.angle) * p.dist;
          p.y = cy + Math.sin(p.angle) * p.dist;
          drawBall(p);
        } else if (p.state === "split") {
          p.x += p.vx; p.y += p.vy;
          p.vx *= .975; p.vy *= .975;
          p.life -= .012;
          p.alpha = Math.max(0, p.life);
          drawBall(p);
        }
      });

      // 清理消亡碎片
      particles = particles.filter(function (p) { return p.state === "orbit" || p.life > 0; });
      // 补充轨道小球，维持数量
      const orbitCount = particles.filter(function (p) { return p.state === "orbit"; }).length;
      if (orbitCount < 24 && !reduceMotion) particles.push(makeBall());

      // 波纹
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 3.5; rp.alpha -= .03;
        if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = "#00d4ff";
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(frame);
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }
    function onClick(e) {
      const p = getPos(e);
      splitAt(p.x, p.y);
    }
    function onKey(e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const cx = W / 2 + (Math.random() - .5) * W * .3;
        const cy = H / 2 + (Math.random() - .5) * H * .3;
        splitAt(cx, cy);
      }
    }

    resize();
    seed();
    if (!reduceMotion) raf = requestAnimationFrame(frame);
    else { // 减少动态：静态绘制一次
      particles.forEach(drawBall);
    }

    wrap.addEventListener("click", onClick);
    wrap.addEventListener("keydown", onKey);
    let rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); seed(); }, 180);
    });
  })();

  /* ---------- 10. Hero 背景图轮播 ---------- */
  (function initHeroSlider() {
    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".hero-dot");
    if (!slides.length) return;
    let idx = 0;
    let timer = null;
    const INTERVAL = 5000;

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle("active", i === idx); });
    }
    function play() { stop(); timer = setInterval(function () { go(idx + 1); }, INTERVAL); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        go(parseInt(dot.getAttribute("data-index"), 10));
        play(); // 手动切换后重置计时
      });
    });
    play();
  })();
});
