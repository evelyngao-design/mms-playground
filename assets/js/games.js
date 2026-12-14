/* =========================================================
   Play page — three tiny games, no libraries
   1. Catch the M&M's (canvas)
   2. Memory flip (DOM)
   3. Build your own M&M (canvas)
   ========================================================= */
(function () {
  "use strict";

  var INK = "#17150F";
  var COLORS = [
    { hex: "#E4002B", light: false },
    { hex: "#FFC72C", light: true },
    { hex: "#0057B8", light: false },
    { hex: "#00A651", light: false },
    { hex: "#FF7900", light: false },
    { hex: "#6B4C3A", light: false }
  ];
  var DISPLAY = "Alfa Slab One, Georgia, serif";

  function rand(min, max) { return min + Math.random() * (max - min); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------------------------------------------------------
     1. Catch the M&M's
     --------------------------------------------------------- */
  (function catchGame() {
    var canvas = document.getElementById("catch-canvas");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var W = canvas.width || 800;
    var H = canvas.height || 460;
    var els = {
      score: document.getElementById("catch-score"),
      time: document.getElementById("catch-time"),
      best: document.getElementById("catch-best"),
      overlay: document.getElementById("catch-overlay"),
      title: document.getElementById("catch-overlay-title"),
      sub: document.getElementById("catch-overlay-sub"),
      start: document.getElementById("catch-start")
    };

    var DURATION = 20;
    var state = {
      running: false,
      score: 0,
      time: DURATION,
      candies: [],
      basketX: W / 2,
      targetX: W / 2,
      keys: { left: false, right: false },
      last: 0,
      spawn: 0,
      raf: 0
    };
    var best = 0;
    try { best = parseInt(localStorage.getItem("mm-catch-best"), 10) || 0; } catch (e) { best = 0; }
    if (els.best) els.best.textContent = best;

    function reset() {
      state.score = 0;
      state.time = DURATION;
      state.candies = [];
      state.basketX = W / 2;
      state.targetX = W / 2;
      state.spawn = 0;
      if (els.score) els.score.textContent = "0";
      if (els.time) els.time.textContent = DURATION;
    }

    function metrics() {
      return {
        basketW: clamp(W * 0.3, 92, 152),
        basketH: clamp(H * 0.082, 28, 40),
        bottom: H - clamp(H * 0.15, 40, 70),
        candyMin: clamp(H * 0.033, 13, 19),
        candyMax: clamp(H * 0.046, 17, 24)
      };
    }

    var lastW = W;
    var lastH = H;
    var firstResize = true;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var w = Math.round(rect.width);
      var h = Math.round(rect.height);
      if (!w || !h) return;

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var sx = lastW ? w / lastW : 1;
      var sy = lastH ? h / lastH : 1;

      W = w;
      H = h;
      lastW = w;
      lastH = h;

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (firstResize) {
        state.basketX = w / 2;
        state.targetX = w / 2;
        firstResize = false;
      } else if (sx !== 1 || sy !== 1) {
        var m = metrics();
        state.candies.forEach(function (c) {
          c.x *= sx;
          c.y *= sy;
          c.r = clamp(c.r * Math.min(sx, sy), m.candyMin, m.candyMax);
        });
        state.basketX = clamp(state.basketX * sx, m.basketW / 2 + 6, W - m.basketW / 2 - 6);
        state.targetX = clamp(state.targetX * sx, m.basketW / 2 + 6, W - m.basketW / 2 - 6);
      }

      draw();
    }

    function start() {
      if (state.running) return;
      reset();
      state.running = true;
      if (els.overlay) els.overlay.hidden = true;
      state.last = performance.now();
      state.raf = requestAnimationFrame(loop);
    }

    function end() {
      state.running = false;
      cancelAnimationFrame(state.raf);
      if (state.score > best) {
        best = state.score;
        try { localStorage.setItem("mm-catch-best", String(best)); } catch (e) { /* ignore */ }
        if (els.best) els.best.textContent = best;
      }
      if (els.title) els.title.textContent = "Time's up!";
      if (els.sub) els.sub.textContent = "You caught " + state.score + " M&M'S. Personal best: " + best + ".";
      if (els.start) els.start.textContent = "Play again";
      if (els.overlay) els.overlay.hidden = false;
    }

    function spawnCandy() {
      var progress = DURATION - state.time;
      var m = metrics();
      state.candies.push({
        x: rand(m.candyMax, W - m.candyMax),
        y: -m.candyMax,
        r: rand(m.candyMin, m.candyMax),
        vy: rand(H * 0.26, H * 0.41) + progress * H * 0.011,
        color: pick(COLORS),
        rot: rand(-0.4, 0.4)
      });
    }

    function update(dt) {
      state.time -= dt;
      if (state.time <= 0) {
        state.time = 0;
        draw();
        end();
        return;
      }

      /* basket controls */
      var m = metrics();
      var half = m.basketW / 2;

      if (state.keys.left || state.keys.right) {
        state.basketX += (state.keys.right ? 1 : -1) * W * 0.62 * dt;
        state.basketX = clamp(state.basketX, half + 6, W - half - 6);
        state.targetX = state.basketX;
      } else {
        state.basketX += (state.targetX - state.basketX) * Math.min(1, dt * 18);
      }

      /* spawning */
      state.spawn += dt * 1000;
      var interval = Math.max(300, 720 - (DURATION - state.time) * 12);
      if (state.spawn >= interval) {
        state.spawn = 0;
        spawnCandy();
      }

      /* falling + catching */
      var basketTop = m.bottom;
      state.candies = state.candies.filter(function (c) {
        c.y += c.vy * dt;
        if (c.y + c.r >= basketTop && c.y < basketTop + m.basketH + 14 && Math.abs(c.x - state.basketX) < half + c.r) {
          state.score += 1;
          if (els.score) els.score.textContent = state.score;
          return false;
        }
        return c.y - c.r < H + 20;
      });

      if (els.time) els.time.textContent = Math.ceil(state.time);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      /* soft background dots */
      ctx.fillStyle = "rgba(23,21,15,.06)";
      for (var gx = 30; gx < W; gx += 46) {
        for (var gy = 30; gy < H; gy += 46) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* candies */
      state.candies.forEach(function (c) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.fillStyle = c.color.hex;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.3)";
        ctx.beginPath();
        ctx.ellipse(-c.r * 0.35, -c.r * 0.4, c.r * 0.3, c.r * 0.18, -0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.color.light ? INK : "#fff";
        ctx.font = "400 " + Math.round(c.r * 1.25) + "px " + DISPLAY;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("m", 0, c.r * 0.1);
        ctx.restore();
      });

      /* basket */
      var m = metrics();
      var bx = state.basketX;
      var by = m.bottom;
      var bw = m.basketW;
      var bh = m.basketH;

      roundRect(ctx, bx - bw / 2, by, bw, bh, bh * 0.34);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.stroke();

      roundRect(ctx, bx - bw / 2 - 7, by - 8, bw + 14, 16, 8);
      ctx.fillStyle = "#E4002B";
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    function loop(now) {
      if (!state.running) return;
      var dt = Math.min(0.05, (now - state.last) / 1000);
      state.last = now;
      update(dt);
      draw();
      if (state.running) state.raf = requestAnimationFrame(loop);
    }

    if (els.start) els.start.addEventListener("click", start);

    function aim(event) {
      if (!state.running) return;
      var rect = canvas.getBoundingClientRect();
      var m = metrics();
      state.targetX = clamp(event.clientX - rect.left, m.basketW / 2 + 6, W - m.basketW / 2 - 6);
    }

    canvas.addEventListener("pointermove", aim);
    canvas.addEventListener("pointerdown", function (event) {
      aim(event);
      if (state.running) event.preventDefault();
    });

    window.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        state.keys.left = true;
        if (state.running) event.preventDefault();
      }
      if (event.key === "ArrowRight") {
        state.keys.right = true;
        if (state.running) event.preventDefault();
      }
    });

    window.addEventListener("keyup", function (event) {
      if (event.key === "ArrowLeft") state.keys.left = false;
      if (event.key === "ArrowRight") state.keys.right = false;
    });

    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();
  })();

  /* ---------------------------------------------------------
     2. Memory flip
     --------------------------------------------------------- */
  (function memoryGame() {
    var grid = document.getElementById("memory-grid");
    if (!grid) return;

    var els = {
      moves: document.getElementById("memory-moves"),
      time: document.getElementById("memory-time"),
      status: document.getElementById("memory-status"),
      restart: document.getElementById("memory-restart")
    };

    var first = null;
    var lock = false;
    var moves = 0;
    var matched = 0;
    var seconds = 0;
    var timer = null;
    var started = false;

    function build() {
      var deck = COLORS.concat(COLORS);
      for (var i = deck.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }

      grid.innerHTML = deck.map(function (c) {
        return '<button class="memory-card" type="button" data-color="' + c.hex + '" aria-label="Hidden card">' +
          '<span class="memory-card__dot' + (c.light ? " is-light" : "") + '" style="--c:' + c.hex + '"></span>' +
          '</button>';
      }).join("");

      first = null;
      lock = false;
      moves = 0;
      matched = 0;
      seconds = 0;
      started = false;
      clearInterval(timer);
      if (els.moves) els.moves.textContent = "0";
      if (els.time) els.time.textContent = "0";
      if (els.status) els.status.textContent = "Find all six pairs.";
    }

    function startTimer() {
      started = true;
      timer = setInterval(function () {
        seconds += 1;
        if (els.time) els.time.textContent = seconds;
      }, 1000);
    }

    function win() {
      clearInterval(timer);
      if (els.status) {
        els.status.textContent = "Cleared in " + moves + " moves and " + seconds + "s. Show-off.";
      }
    }

    grid.addEventListener("click", function (event) {
      var card = event.target.closest(".memory-card");
      if (!card || lock) return;
      if (card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;

      if (!started) startTimer();
      card.classList.add("is-flipped");

      if (!first) {
        first = card;
        return;
      }

      var second = card;
      moves += 1;
      if (els.moves) els.moves.textContent = moves;
      lock = true;

      if (first.dataset.color === second.dataset.color) {
        setTimeout(function () {
          first.classList.add("is-matched");
          second.classList.add("is-matched");
          first.setAttribute("aria-label", "Matched card");
          second.setAttribute("aria-label", "Matched card");
          matched += 2;
          first = null;
          lock = false;
          if (matched === 12) win();
        }, 320);
      } else {
        setTimeout(function () {
          first.classList.remove("is-flipped");
          second.classList.remove("is-flipped");
          first = null;
          lock = false;
        }, 760);
      }
    });

    if (els.restart) els.restart.addEventListener("click", build);

    build();
  })();

  /* ---------------------------------------------------------
     3. Build your own M&M
     --------------------------------------------------------- */
  (function customizer() {
    var canvas = document.getElementById("custom-canvas");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;
    var state = { color: "#E4002B", text: "m", face: "happy" };

    var textInput = document.getElementById("custom-text");
    var colorWrap = document.getElementById("custom-colors");
    var faceWrap = document.getElementById("custom-faces");
    var download = document.getElementById("custom-download");

    function drawFace() {
      var cx = W / 2;
      var eyeY = 198;

      if (state.face === "cool") {
        ctx.fillStyle = INK;
        roundRect(ctx, cx - 76, eyeY - 20, 58, 40, 12);
        ctx.fill();
        roundRect(ctx, cx + 18, eyeY - 20, 58, 40, 12);
        ctx.fill();
        ctx.fillRect(cx - 18, eyeY - 6, 36, 10);
        ctx.strokeStyle = "rgba(255,255,255,.6)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 66, eyeY - 10);
        ctx.lineTo(cx - 40, eyeY - 10);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        [-44, 44].forEach(function (dx) {
          ctx.beginPath();
          ctx.ellipse(cx + dx, eyeY, 26, 31, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.fillStyle = INK;
        [-42, 46].forEach(function (dx) {
          ctx.beginPath();
          ctx.arc(cx + dx, eyeY + 5, 12, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      var mouthY = 262;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      if (state.face === "silly") {
        ctx.beginPath();
        ctx.arc(cx, mouthY, 26, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = "#F26D8C";
        ctx.beginPath();
        ctx.ellipse(cx, mouthY + 26, 15, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, mouthY - 6, 34, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#FFF8F0";
      ctx.fillRect(0, 0, W, H);

      var cx = W / 2;
      var cy = 236;
      var r = 178;

      ctx.fillStyle = "rgba(23,21,15,.10)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + r + 24, r * 0.72, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = state.color;
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,.22)";
      ctx.beginPath();
      ctx.ellipse(cx - 70, cy - 96, 56, 30, -0.6, 0, Math.PI * 2);
      ctx.fill();

      drawFace();

      var text = (state.text || "m").slice(0, 8);
      var size = 108;
      ctx.font = "400 " + size + "px " + DISPLAY;
      while (ctx.measureText(text).width > 250 && size > 26) {
        size -= 4;
        ctx.font = "400 " + size + "px " + DISPLAY;
      }
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, 352);
    }

    if (colorWrap) {
      colorWrap.innerHTML = COLORS.map(function (c) {
        return '<button class="color-btn" type="button" data-hex="' + c.hex +
          '" style="--c:' + c.hex + '" aria-label="Use ' + c.hex + '"></button>';
      }).join("");

      colorWrap.addEventListener("click", function (event) {
        var btn = event.target.closest(".color-btn");
        if (!btn) return;
        state.color = btn.dataset.hex;
        draw();
      });
    }

    if (textInput) {
      textInput.addEventListener("input", function () {
        state.text = textInput.value;
        draw();
      });
    }

    if (faceWrap) {
      faceWrap.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-face]");
        if (!btn) return;
        state.face = btn.dataset.face;
        faceWrap.querySelectorAll("[data-face]").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        draw();
      });
    }

    if (download) {
      download.addEventListener("click", function () {
        var link = document.createElement("a");
        link.download = "my-mms.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
      });
    }

    draw();
  })();
})();
