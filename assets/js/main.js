/* =========================================================
   Shared behaviour + candy artwork
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "mm-theme";

  /* ---- colour theme dots ---- */
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved) root.dataset.theme = saved;
  } catch (err) {
    /* private mode: ignore */
  }

  var dots = document.querySelectorAll("[data-theme-option]");
  if (dots.length) {
    var syncDots = function () {
      var active = root.dataset.theme || "red";
      dots.forEach(function (dot) {
        dot.setAttribute("aria-pressed", String(dot.dataset.themeOption === active));
      });
    };
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var value = dot.dataset.themeOption;
        root.dataset.theme = value;
        try { localStorage.setItem(STORAGE_KEY, value); } catch (err) { /* ignore */ }
        syncDots();
      });
    });
    syncDots();
  }

  /* ---- mobile nav ---- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---- current page highlight ---- */
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-nav a").forEach(function (link) {
    if (link.getAttribute("href") === page) link.setAttribute("aria-current", "page");
  });

  /* ---- scroll reveal ---- */
  var items = document.querySelectorAll("[data-reveal]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---- footer year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/* =========================================================
   Candy icon artwork — flat sticker style:
   egg-shaped body, thick ink outline, oversized white m,
   huge eyes, floating brows, no limbs.
   ========================================================= */

(function () {
  "use strict";

  var INK = "#17150F";

  window.mmCrew = [
    {
      name: "Red",
      role: "Self-appointed leader",
      color: "#E4002B",
      rx: 76, ry: 78, angle: -7,
      face: "smug",
      tilt: "-1.2deg",
      tagline: "Confident, charismatic and quick-witted.",
      quote: "“I instinctively know I have great instincts.”",
      story: "Red treats leadership as a natural role. The official character guide describes him as the crew’s self-appointed leader, with great instincts and a sharp sense of humour.",
      traits: ["Confident", "Charismatic", "Leader"]
    },
    {
      name: "Yellow",
      role: "The optimistic friend",
      color: "#FFC72C",
      rx: 58, ry: 88, angle: 7,
      face: "laugh",
      tilt: "1deg",
      tagline: "Lovable, sweet and optimistic.",
      quote: "“My favorite thing about today is everything.”",
      story: "Yellow is the cheerful friend of the crew. His lovable, optimistic personality is the centre of his official profile — no elaborate backstory required.",
      traits: ["Sweet", "Goofy", "Optimistic"]
    },
    {
      name: "Blue",
      role: "The laid-back one",
      color: "#0057B8",
      rx: 57, ry: 87, angle: -7,
      face: "smile",
      tilt: "-0.8deg",
      tagline: "Cool, calm and collected.",
      quote: "“I woke up like this.”",
      story: "Blue brings a relaxed counterpoint to the group’s louder personalities. The official guide emphasises his chill attitude and laid-back energy.",
      traits: ["Cool", "Calm", "Collected"]
    },
    {
      name: "Green",
      role: "Confident and self-assured",
      color: "#00A651",
      rx: 66, ry: 82, angle: -9,
      face: "sassy",
      tilt: "1.3deg",
      tagline: "Style, charm and plenty of confidence.",
      quote: "“I’m too busy shining to throw shade.”",
      story: "Green is confident, self-assured and comfortable in her own skin. Her bold personality and sense of style have made her one of the brand’s most recognisable mascots.",
      traits: ["Confident", "Stylish", "Self-assured"]
    },
    {
      name: "Orange",
      role: "The cautious worrier",
      color: "#FF7900",
      rx: 84, ry: 64, angle: 5,
      face: "worried",
      tilt: "-1deg",
      tagline: "Anxious, cautious and endearing.",
      quote: "“I find your lack of concern extremely concerning.”",
      story: "Orange worries about things the rest of the crew might ignore. That anxious but relatable personality is the defining feature of his official character profile.",
      traits: ["Anxious", "Cautious", "Endearing"]
    },
    {
      name: "Brown",
      role: "Smart and sophisticated",
      color: "#6B4C3A",
      rx: 64, ry: 84, angle: 6,
      face: "calm",
      tilt: "0.9deg",
      tagline: "Wit, composure and a no-nonsense approach.",
      quote: "“Not bossy. Just the boss.”",
      story: "Brown is smart, sophisticated and direct. The official character guide describes her as bringing wit and composure to the crew.",
      traits: ["Smart", "Sophisticated", "No-nonsense"]
    }
  ];

  window.mmCharacterSVG = function (c) {
    var cx = 110;
    var cy = 122;
    var rx = c.rx;
    var ry = c.ry;
    var top = cy - ry;
    var bottom = cy + ry;

    var w = rx * 0.37;
    var h = w * 1.15;
    var eyeY = cy - ry * 0.43;
    var eyeLX = cx - rx * 0.38;
    var eyeRX = cx + rx * 0.38;
    var mouthTop = eyeY + h + 5;
    var mFont = Math.round(Math.min(rx * 0.95, ry * 0.9));
    var mBase = bottom - 8;
    var mTop = mBase - mFont * 0.56;
    var mouthH = Math.min(30, Math.max(14, mTop - mouthTop - 12));
    var openFace = c.face === "laugh" || c.face === "smile";
    var mw = rx * (openFace ? 0.55 : 0.46);
    var bY = top - 2;
    var lx1 = eyeLX - w * 0.68;
    var lx2 = eyeLX + w * 0.68;
    var rx1 = eyeRX - w * 0.68;
    var rx2 = eyeRX + w * 0.68;
    var angle = c.angle || 0;

    function eyeOpen(ex, lookX, lookY) {
      var pr = w * 0.42;
      return '<ellipse cx="' + ex + '" cy="' + eyeY + '" rx="' + w + '" ry="' + h + '" fill="#fff" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="' + (ex + lookX) + '" cy="' + (eyeY + lookY) + '" r="' + pr + '" fill="' + INK + '"/>' +
        '<circle cx="' + (ex + lookX - pr * 0.3) + '" cy="' + (eyeY + lookY - pr * 0.35) + '" r="' + (pr * 0.28) + '" fill="#fff"/>';
    }

    function eyeLid(ex, lookX) {
      var pr = w * 0.38;
      return '<path d="M' + (ex - w) + ' ' + eyeY + ' A ' + w + ' ' + h + ' 0 0 0 ' + (ex + w) + ' ' + eyeY + ' Z" fill="#fff" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="' + (ex + lookX) + '" cy="' + (eyeY + h * 0.42) + '" r="' + pr + '" fill="' + INK + '"/>' +
        '<circle cx="' + (ex + lookX - pr * 0.3) + '" cy="' + (eyeY + h * 0.42 - pr * 0.35) + '" r="' + (pr * 0.26) + '" fill="#fff"/>' +
        '<path d="M' + (ex - w) + ' ' + eyeY + ' L' + (ex + w) + ' ' + eyeY + '" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>';
    }

    function browMark(x1, x2, y, lift) {
      var mid = (x1 + x2) / 2;
      return '<path d="M' + x1 + ' ' + y + ' Q' + mid + ' ' + (y - lift) + ' ' + x2 + ' ' + (y - 4) +
        ' Q' + mid + ' ' + (y - lift + 8) + ' ' + x1 + ' ' + y + ' Z" fill="' + INK + '"/>';
    }

    function openMouth(teeth, tongue) {
      var s = '<path d="M' + (cx - mw) + ' ' + (mouthTop + 6) + ' Q' + cx + ' ' + (mouthTop - 4) + ' ' + (cx + mw) + ' ' + (mouthTop + 6) +
        ' Q' + (cx + mw * 0.7) + ' ' + (mouthTop + mouthH) + ' ' + cx + ' ' + (mouthTop + mouthH) +
        ' Q' + (cx - mw * 0.7) + ' ' + (mouthTop + mouthH) + ' ' + (cx - mw) + ' ' + (mouthTop + 6) + ' Z" fill="#4A0E12" stroke="' + INK + '" stroke-width="4"/>';
      if (teeth) {
        s += '<path d="M' + (cx - mw + 5) + ' ' + (mouthTop + 8) + ' Q' + cx + ' ' + (mouthTop + 2) + ' ' + (cx + mw - 5) + ' ' + (mouthTop + 8) +
          ' L' + (cx + mw - 8) + ' ' + (mouthTop + 15) + ' Q' + cx + ' ' + (mouthTop + 10) + ' ' + (cx - mw + 8) + ' ' + (mouthTop + 15) + ' Z" fill="#fff"/>';
      }
      if (tongue) {
        s += '<ellipse cx="' + cx + '" cy="' + (mouthTop + mouthH - 5) + '" rx="' + (mw * 0.42) + '" ry="' + (mouthH * 0.26) + '" fill="#E85A6B"/>';
      }
      return s;
    }

    var eyes = "";
    var browsMarkup = "";
    var mouth = "";
    var lashes = "";

    switch (c.face) {
      case "laugh":
        eyes = eyeOpen(eyeLX, -1, -3) + eyeOpen(eyeRX, -1, -3);
        browsMarkup = browMark(lx1, lx2, bY, 13) + browMark(rx1, rx2, bY, 13);
        mouth = openMouth(true, true);
        break;
      case "smile":
        eyes = eyeLid(eyeLX, 1) + eyeLid(eyeRX, 1);
        browsMarkup = browMark(lx1, lx2, bY + 2, 11) + browMark(rx1, rx2, bY - 4, 14);
        mouth = openMouth(true, true);
        break;
      case "sassy":
        eyes = eyeLid(eyeLX, 2) + eyeLid(eyeRX, 2);
        lashes = '<path d="M' + (eyeRX + w - 2) + ' ' + (eyeY - 4) + ' l10 -7" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M' + (eyeRX + w) + ' ' + (eyeY + 4) + ' l11 -2" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M' + (eyeLX - w + 2) + ' ' + (eyeY - 4) + ' l-10 -7" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
        browsMarkup = browMark(lx1, lx2, bY - 1, 15) + browMark(rx1, rx2, bY + 4, 9);
        mouth = '<ellipse cx="' + cx + '" cy="' + (mouthTop + 10) + '" rx="' + (mw * 0.38) + '" ry="' + (mouthH * 0.42) + '" fill="#4A0E12" stroke="' + INK + '" stroke-width="4"/>' +
          '<ellipse cx="' + cx + '" cy="' + (mouthTop + mouthH * 0.72) + '" rx="' + (mw * 0.26) + '" ry="' + (mouthH * 0.16) + '" fill="#E85A6B"/>';
        break;
      case "worried":
        eyes = eyeOpen(eyeLX, 0, 4) + eyeOpen(eyeRX, 0, 4);
        browsMarkup = browMark(lx1, lx2, bY + 3, 8) + browMark(rx1, rx2, bY + 3, 8);
        mouth = '<path d="M' + (cx - mw * 0.8) + ' ' + (mouthTop + 10) + ' Q' + (cx - mw * 0.3) + ' ' + (mouthTop + 2) + ' ' + cx + ' ' + (mouthTop + 10) +
          ' Q' + (cx + mw * 0.3) + ' ' + (mouthTop + 16) + ' ' + (cx + mw * 0.8) + ' ' + (mouthTop + 8) + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
        break;
      case "calm":
        eyes = eyeLid(eyeLX, 0) + eyeLid(eyeRX, 0);
        browsMarkup = browMark(lx1, lx2, bY, 10) + browMark(rx1, rx2, bY, 10);
        mouth = '<path d="M' + (cx - mw * 0.6) + ' ' + (mouthTop + 10) + ' Q' + cx + ' ' + (mouthTop + 20) + ' ' + (cx + mw * 0.6) + ' ' + (mouthTop + 10) + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
        break;
      default:
        eyes = eyeLid(eyeLX, 1) + eyeLid(eyeRX, 1);
        browsMarkup = browMark(lx1, lx2, bY + 3, 11) + browMark(rx1, rx2, bY - 5, 15);
        mouth = '<path d="M' + (cx - mw * 0.8) + ' ' + (mouthTop + 12) + ' Q' + (cx - 6) + ' ' + (mouthTop + 24) + ' ' + (cx + mw * 0.5) + ' ' + (mouthTop + 10) +
          ' Q' + (cx + mw * 0.75) + ' ' + (mouthTop + 4) + ' ' + (cx + mw * 0.85) + ' ' + (mouthTop + 2) + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    }

    return '<svg viewBox="0 0 220 270" role="img" aria-label="' + c.name + ' — ' + c.role + '">' +
      '<ellipse cx="110" cy="' + (bottom + 16) + '" rx="' + (rx * 0.72) + '" ry="8" fill="' + INK + '" opacity=".1"/>' +
      '<g transform="rotate(' + angle + ' 110 122)">' +
      '<ellipse cx="110" cy="122" rx="' + rx + '" ry="' + ry + '" fill="' + c.color + '" stroke="' + INK + '" stroke-width="7"/>' +
      '<text x="110" y="' + mBase + '" text-anchor="middle" font-family="Alfa Slab One, Georgia, &quot;Times New Roman&quot;, serif" ' +
        'font-size="' + mFont + '" fill="#fff">m</text>' +
      eyes + lashes + browsMarkup + mouth +
      '</g></svg>';
  };

  /* small candy used in lists and cards */
  window.mmCandySVG = function (color, size) {
    size = size || 100;
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size +
      '" role="img" aria-hidden="true" focusable="false">' +
      '<ellipse cx="50" cy="51" rx="44" ry="42" fill="' + color + '" stroke="#2B160C" stroke-width="5"/>' +
      '<ellipse cx="35" cy="34" rx="11" ry="6" fill="#fff" opacity=".16"/>' +
      '<text x="50" y="66" text-anchor="middle" font-family="Alfa Slab One, Georgia, serif" ' +
      'font-size="38" fill="#fff">m</text>' +
      '</svg>';
  };
})();
