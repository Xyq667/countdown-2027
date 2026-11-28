(() => {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Countdown                                                           */
  /* ------------------------------------------------------------------ */

  // Fixed instant (China Standard Time), so every visitor counts to the same moment.
  const TARGET = Date.parse("2027-01-20T05:00:00+08:00");
  const countdown = document.getElementById("countdown");
  const digitEls = Array.from(countdown.querySelectorAll(".digit"));
  const colonEls = Array.from(countdown.querySelectorAll(".colon"));

  const GLYPHS = "0123456789#%&@$?!/\\|<>{}[]=+*^~";
  const GLYPH_COUNT = GLYPHS.length;

  let realDigits = ["0", "0", "0", "0", "0", "0", "0", "0", "0"];
  let glitching = false;
  let glitchTimer = 0;
  let glitchEndTimer = 0;
  let glitchFrame = 0;
  let lastScramble = 0;

  function remainingParts() {
    const delta = TARGET - Date.now();
    const totalSeconds = Math.max(0, Math.ceil(delta / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      days: String(days).padStart(3, "0"),
      hours: String(hours).padStart(2, "0"),
      minutes: String(minutes).padStart(2, "0"),
      seconds: String(seconds).padStart(2, "0")
    };
  }

  function paintReal() {
    for (let i = 0; i < digitEls.length; i += 1) {
      if (digitEls[i].textContent !== realDigits[i]) {
        digitEls[i].textContent = realDigits[i];
      }
    }
  }

  function restoreReal() {
    for (let i = 0; i < digitEls.length; i += 1) {
      digitEls[i].textContent = realDigits[i];
      digitEls[i].style.transform = "";
      digitEls[i].style.opacity = "";
    }
    colonEls.forEach((colon) => {
      colon.style.opacity = "";
    });
  }

  function updateTime() {
    const parts = remainingParts();
    realDigits = [
      ...parts.days,
      ...parts.hours,
      ...parts.minutes,
      ...parts.seconds
    ];
    if (!glitching) paintReal();
  }

  function randomGlyph() {
    return GLYPHS[(Math.random() * GLYPH_COUNT) | 0];
  }

  function scramble() {
    let randomized = 0;

    for (let i = 0; i < digitEls.length; i += 1) {
      const el = digitEls[i];
      if (randomized < 4 || Math.random() < 0.76) {
        el.textContent = randomGlyph();
        el.style.transform =
          "translate3d(" +
          (Math.random() * 7 - 3.5).toFixed(2) +
          "px," +
          (Math.random() * 9 - 4.5).toFixed(2) +
          "px,0)" +
          (Math.random() < 0.15
            ? " scaleY(" + (1.05 + Math.random() * 0.5).toFixed(2) + ")"
            : "");
        el.style.opacity = Math.random() < 0.1 ? "0.22" : "1";
        randomized += 1;
      } else {
        el.textContent = realDigits[i];
        el.style.transform = "";
        el.style.opacity = "";
      }
    }

    colonEls.forEach((colon) => {
      colon.style.opacity = Math.random() < 0.2 ? "0.1" : "";
    });
  }

  function glitchLoop(now) {
    if (!glitching) return;
    if (now - lastScramble > 55 + Math.random() * 30) {
      scramble();
      lastScramble = now;
    }
    glitchFrame = requestAnimationFrame(glitchLoop);
  }

  function endGlitch() {
    if (!glitching) return;
    glitching = false;
    window.clearTimeout(glitchEndTimer);
    cancelAnimationFrame(glitchFrame);
    countdown.classList.remove("is-glitching");
    updateTime();
    restoreReal();
    scheduleGlitch();
  }

  function startGlitch() {
    if (glitching) return;
    updateTime();
    glitching = true;
    lastScramble = 0;
    countdown.classList.add("is-glitching");
    scramble();

    const duration =
      Math.random() < 0.14
        ? 800 + Math.random() * 480
        : 150 + Math.random() * 460;

    glitchEndTimer = window.setTimeout(endGlitch, duration);
    glitchFrame = requestAnimationFrame(glitchLoop);
  }

  function scheduleGlitch() {
    window.clearTimeout(glitchTimer);
    glitchTimer = window.setTimeout(startGlitch, 380 + Math.random() * 900);
  }

  updateTime();
  window.setInterval(updateTime, 250);
  scheduleGlitch();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearTimeout(glitchTimer);
      if (glitching) {
        glitching = false;
        window.clearTimeout(glitchEndTimer);
        cancelAnimationFrame(glitchFrame);
        countdown.classList.remove("is-glitching");
        restoreReal();
      }
    } else {
      updateTime();
      if (!glitching) scheduleGlitch();
    }
  });

  /* ------------------------------------------------------------------ */
  /* Geometric depth field                                               */
  /* ------------------------------------------------------------------ */

  const TAU = Math.PI * 2;
  const HUES = [188, 194, 203, 214, 258, 274, 292, 322, 42, 158];
  const SHAPE_TYPES = [
    "ring", "ring", "triangle", "triangle", "square", "hex",
    "diamond", "cross", "arc", "ring", "hex", "triangle"
  ];

  // Far to near. Haze is a cheap out-of-focus halo baked into the vector pass.
  const BANDS = [
    {
      count: 33,
      depth: [0, 0.32],
      size: [0.015, 0.075],
      speed: [5, 23],
      alpha: [0.18, 0.4],
      width: [0.5, 0.9],
      haze: 0.95,
      fill: 0.08
    },
    {
      count: 20,
      depth: [0.32, 0.7],
      size: [0.032, 0.155],
      speed: [17, 58],
      alpha: [0.24, 0.48],
      width: [0.7, 1.35],
      haze: 0.12,
      fill: 0.15
    },
    {
      count: 10,
      depth: [0.7, 1],
      size: [0.08, 0.43],
      speed: [42, 108],
      alpha: [0.27, 0.52],
      width: [1.1, 2.2],
      haze: 0.6,
      fill: 0.2
    }
  ];

  const canvas = document.getElementById("layer-main");
  const ctx = canvas.getContext("2d", { alpha: true });

  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 1.6);
  let spawnIndex = 1;
  let shapes = [];
  let startedAt = performance.now();
  let lastDraw = 0;

  const RENDER_SCALE = 0.82;
  const BACKGROUND_INTERVAL = 1000 / 30;

  function halton(index, base) {
    let value = 0;
    let fraction = 1;
    let i = index;
    while (i > 0) {
      fraction /= base;
      value += fraction * (i % base);
      i = Math.floor(i / base);
    }
    return value;
  }

  function makeShape(def, initial) {
    const index = spawnIndex;
    spawnIndex += 1;

    const depth = def.depth[0] + (def.depth[1] - def.depth[0]) * halton(index, 2);
    const speed =
      def.speed[0] +
      (def.speed[1] - def.speed[0]) * (0.08 + 0.84 * halton(index, 3));
    const size =
      Math.min(W, H) *
      (def.size[0] + (def.size[1] - def.size[0]) * halton(index, 5)) *
      (0.62 + 0.96 * halton(index, 7));
    const alpha =
      (def.alpha[0] +
        (def.alpha[1] - def.alpha[0]) * halton(index, 17)) *
      (0.86 + Math.random() * 0.22);

    const x = initial
      ? -W * 0.18 + halton(index, 11) * W * 1.38
      : W + size * 1.4 + Math.random() * W * 0.16;

    const baseY = initial
      ? -H * 0.08 + halton(index, 13) * H * 1.16
      : -H * 0.04 + Math.random() * H * 1.08;

    return {
      def,
      type: SHAPE_TYPES[
        Math.floor(halton(index, 23) * SHAPE_TYPES.length) % SHAPE_TYPES.length
      ],
      hue: HUES[Math.floor(halton(index, 29) * HUES.length) % HUES.length],
      x,
      baseY,
      size,
      depth,
      speed,
      alpha: Math.min(0.56, alpha),
      lineWidth:
        def.width[0] +
        (def.width[1] - def.width[0]) * halton(index, 19) +
        depth * 0.35,
      haze: def.haze * (0.72 + Math.random() * 0.56),
      rot: halton(index, 31) * TAU,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.018 + Math.random() * 0.22),
      wobbleAmp: H * (0.004 + Math.random() * 0.035),
      wobbleSpeed: 0.25 + Math.random() * 0.75,
      phase: halton(index, 37) * TAU,
      twinkle: 0.3 + Math.random() * 1.2,
      dash: Math.random() < 0.16,
      fill: Math.random() < def.fill,
      arcs: Math.random() < 0.5 ? 2 : 1,
      inner: Math.random() < 0.38
    };
  }

  function resetShape(shape) {
    Object.assign(shape, makeShape(shape.def, false));
  }

  function resizeScene() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 1.6);

    const pixelRatio = DPR * RENDER_SCALE;
    canvas.width = Math.max(1, Math.round(W * pixelRatio));
    canvas.height = Math.max(1, Math.round(H * pixelRatio));
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingEnabled = true;

    const density = Math.min(
      1.35,
      Math.max(0.72, Math.sqrt((W * H) / (1440 * 900)))
    );

    shapes = [];
    BANDS.forEach((band) => {
      const count = Math.max(4, Math.round(band.count * density));
      for (let i = 0; i < count; i += 1) {
        shapes.push(makeShape(band, true));
      }
    });

    lastDraw = 0;
  }

  function polygon(radius, sides, startAngle) {
    for (let i = 0; i < sides; i += 1) {
      const angle = startAngle + (i / sides) * TAU;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawShape(shape, time, bloom) {
    const y =
      shape.baseY +
      Math.sin(time * shape.wobbleSpeed + shape.phase) * shape.wobbleAmp;
    const twinkle =
      0.84 + 0.16 * Math.sin(time * shape.twinkle + shape.phase * 1.7);
    const s = shape.size;
    const hue = shape.hue;
    const alpha = shape.alpha * twinkle;

    ctx.save();
    ctx.translate(shape.x, y);
    ctx.rotate(shape.rot);
    ctx.globalAlpha = bloom ? alpha * 0.15 : alpha;
    ctx.strokeStyle = "hsla(" + hue + ", 88%, 72%, 1)";
    ctx.fillStyle = "hsla(" + hue + ", 90%, 62%, .13)";
    ctx.lineWidth = bloom ? shape.lineWidth * 5 : shape.lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (shape.dash && !bloom) {
      ctx.setLineDash([Math.max(2, s * 0.09), Math.max(2, s * 0.06)]);
    }

    ctx.beginPath();

    switch (shape.type) {
      case "ring": {
        ctx.arc(0, 0, s * 0.5, 0, TAU);
        if (shape.fill && !bloom) ctx.fill();
        ctx.stroke();
        if (shape.inner && !bloom) {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.29, 0, TAU);
          ctx.stroke();
        }
        break;
      }
      case "triangle": {
        polygon(s * 0.56, 3, -Math.PI / 2);
        if (shape.fill && !bloom) ctx.fill();
        ctx.stroke();
        if (shape.inner && !bloom) {
          ctx.beginPath();
          polygon(s * 0.3, 3, -Math.PI / 2);
          ctx.stroke();
        }
        break;
      }
      case "square": {
        const half = s * 0.38;
        ctx.rect(-half, -half, half * 2, half * 2);
        if (shape.fill && !bloom) ctx.fill();
        ctx.stroke();
        if (shape.inner && !bloom) {
          ctx.beginPath();
          const inner = half * 0.55;
          ctx.rect(-inner, -inner, inner * 2, inner * 2);
          ctx.stroke();
        }
        break;
      }
      case "hex": {
        polygon(s * 0.52, 6, Math.PI / 6);
        if (shape.fill && !bloom) ctx.fill();
        ctx.stroke();
        break;
      }
      case "diamond": {
        polygon(s * 0.58, 4, Math.PI / 4);
        if (shape.fill && !bloom) ctx.fill();
        ctx.stroke();
        break;
      }
      case "cross": {
        const arm = s * 0.5;
        const gap = s * 0.1;
        ctx.moveTo(-arm, 0);
        ctx.lineTo(-gap, 0);
        ctx.moveTo(gap, 0);
        ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm);
        ctx.lineTo(0, -gap);
        ctx.moveTo(0, gap);
        ctx.lineTo(0, arm);
        ctx.stroke();
        if (shape.inner && !bloom) {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.16, 0, TAU);
          ctx.stroke();
        }
        break;
      }
      case "arc": {
        const radius = s * 0.47;
        const arcs = bloom ? 1 : shape.arcs;
        for (let i = 0; i < arcs; i += 1) {
          const start = shape.phase + i * 1.7;
          if (i > 0) ctx.beginPath();
          ctx.arc(0, 0, radius * (1 - i * 0.17), start, start + TAU * 0.34);
          ctx.stroke();
        }
        break;
      }
      default: {
        ctx.arc(0, 0, s * 0.28, 0, TAU);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function updateAndDraw(time, dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    for (let i = 0; i < shapes.length; i += 1) {
      const shape = shapes[i];
      shape.x -= shape.speed * dt;
      shape.rot += shape.spin * dt;

      if (shape.x + shape.size < -W * 0.12) {
        resetShape(shape);
      }

      if (shape.haze > 0.18) drawShape(shape, time, true);
      drawShape(shape, time, false);
    }

    ctx.restore();
  }

  function frame(now) {
    if (!document.hidden && now - lastDraw >= BACKGROUND_INTERVAL) {
      const dt = Math.min((now - lastDraw) / 1000, 0.06);
      lastDraw = now;
      updateAndDraw((now - startedAt) / 1000, dt);
    }

    requestAnimationFrame(frame);
  }

  resizeScene();
  requestAnimationFrame(frame);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeScene, 160);
  });
})();
