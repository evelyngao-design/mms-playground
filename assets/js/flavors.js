/* =========================================================
   Flavors page — filterable catalog + candy designer
   ========================================================= */
(function () {
  "use strict";

  var INK = "#17150F";
  var flavors = [
    { name: "Milk Chocolate", type: "chocolate", label: "Chocolate", color: "#E4002B", sweet: 4, texture: "Smooth", note: "The 1941 original. Still undefeated." },
    { name: "Peanut", type: "peanut", label: "Peanut", color: "#FFC72C", sweet: 3, texture: "Crunchy", note: "A whole roasted peanut in a chocolate shell." },
    { name: "Peanut Butter", type: "peanut", label: "Peanut", color: "#FF7900", sweet: 4, texture: "Creamy", note: "Soft peanut butter center, no messy hands required." },
    { name: "Crispy", type: "crispy", label: "Crispy", color: "#0057B8", sweet: 3, texture: "Crispy", note: "Crisped rice that snaps back." },
    { name: "Caramel", type: "chocolate", label: "Chocolate", color: "#C8761B", sweet: 5, texture: "Gooey", note: "Molten caramel with a chocolate coat." },
    { name: "Pretzel", type: "crispy", label: "Crispy", color: "#6B4C3A", sweet: 2, texture: "Salty", note: "Sweet shell, salty pretzel crunch." },
    { name: "Almond", type: "peanut", label: "Peanut", color: "#9C6B3F", sweet: 3, texture: "Nutty", note: "A whole almond doing the heavy lifting." },
    { name: "Dark Chocolate", type: "chocolate", label: "Chocolate", color: "#5C3A2E", sweet: 2, texture: "Intense", note: "Deep, bittersweet cocoa, one hundred percent mood." },
    { name: "Fudge Brownie", type: "chocolate", label: "Chocolate", color: "#7B3F00", sweet: 5, texture: "Fudgy", note: "Brownie batter hiding in the middle." },
    { name: "Cold Brew", type: "limited", label: "Limited", color: "#3B2A20", sweet: 3, texture: "Bold", note: "Coffee in the shell. Study fuel." },
    { name: "Strawberry", type: "fruity", label: "Fruity", color: "#E8336D", sweet: 5, texture: "Fruity", note: "Berry-forward, unapologetically pink." },
    { name: "Coconut", type: "fruity", label: "Fruity", color: "#A0714F", sweet: 4, texture: "Tropical", note: "Toasted coconut with a beach agenda." }
  ];

  var grid = document.getElementById("flavor-grid");

  /* ---- candy designer ---- */
  var outside = document.getElementById("designer-outside");
  if (!outside) return;

  var inside = document.getElementById("designer-inside");
  var nameInput = document.getElementById("designer-name");
  var previewName = document.getElementById("designer-preview-name");
  var formula = document.getElementById("designer-formula");
  var layers = document.getElementById("designer-layers");
  var hint = document.getElementById("designer-hint");
  var customInput = document.getElementById("mixer-custom");

  var colors = [
    { name: "Red", hex: "#E4002B", adj: "Molten" },
    { name: "Yellow", hex: "#FFC72C", adj: "Sunny" },
    { name: "Blue", hex: "#0057B8", adj: "Midnight" },
    { name: "Green", hex: "#00A651", adj: "Lucky" },
    { name: "Orange", hex: "#FF7900", adj: "Turbo" },
    { name: "Brown", hex: "#6B4C3A", adj: "Velvet" }
  ];
  var fillings = flavors.map(function (f) { return f.name; });
  var sweetWords = ["Light", "Soft", "Classic", "Deluxe", "Overdrive"];
  var shapes = {
    classic: { label: "Classic", rx: 80, ry: 74, angle: -7 },
    peanut: { label: "Peanut", rx: 62, ry: 96, angle: 8 },
    almond: { label: "Almond", rx: 70, ry: 88, angle: -4, egg: true },
    wide: { label: "Wide", rx: 86, ry: 63, angle: 5 },
    mini: { label: "Mini", rx: 58, ry: 54, angle: -7 }
  };
  var eyeTypes = [
    ["bright", "Bright"], ["sleepy", "Sleepy"], ["skeptical", "Skeptical"],
    ["cool", "Cool"], ["lashes", "Lashes"], ["surprised", "Surprised"]
  ];
  var mouthTypes = [
    ["smile", "Smile"], ["smirk", "Smirk"], ["grin", "Grin"],
    ["worried", "Worried"], ["wow", "Wow"], ["lips", "Lips"]
  ];

  function freshState() {
    return {
      name: "My M&M",
      shape: "classic",
      color: colors[0],
      fillings: [fillings[0]],
      sweet: 3,
      eyes: "bright",
      mouth: "smile"
    };
  }
  var state = freshState();
  var steps = Array.from(document.querySelectorAll(".designer-controls .designer__step"));
  var backButton = document.getElementById("designer-back");
  var nextButton = document.getElementById("designer-next");
  var shareActions = document.getElementById("designer-share-actions");
  var stepCount = document.getElementById("designer-step-count");
  var progressDots = document.getElementById("designer-progress-dots");
  var currentStep = 0;

  progressDots.innerHTML = steps.map(function () { return "<i></i>"; }).join("");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopQuery = window.matchMedia("(min-width: 900px)");
  var controls = document.querySelector(".designer-controls");

  function showStep(index, silent) {
    var next = Math.max(0, Math.min(index, steps.length - 1));
    var direction = next >= currentStep ? 1 : -1;
    currentStep = next;
    steps.forEach(function (step, i) { step.hidden = i !== currentStep; });
    backButton.disabled = currentStep === 0;
    nextButton.style.display = currentStep === steps.length - 1 ? "none" : "";
    nextButton.textContent = currentStep === steps.length - 2 ? "Choose a mouth" : "Next step";
    shareActions.hidden = currentStep !== steps.length - 1;
    stepCount.textContent = "Step " + (currentStep + 1) + " of " + steps.length;
    Array.from(progressDots.children).forEach(function (dot, i) {
      dot.classList.toggle("is-active", i <= currentStep);
    });
    if (!silent && !reduceMotion) {
      var active = steps[currentStep];
      active.classList.remove("is-entering");
      void active.offsetWidth;
      active.style.setProperty("--step-dir", String(direction));
      active.classList.add("is-entering");
    }
  }

  function equalizeSteps() {
    if (!controls) return;
    if (!desktopQuery.matches) {
      controls.style.minHeight = "";
      return;
    }
    controls.style.minHeight = "";
    controls.style.alignSelf = "start";
    var start = currentStep;
    var tallest = 0;
    for (var i = 0; i < steps.length; i++) {
      showStep(i, true);
      tallest = Math.max(tallest, controls.offsetHeight);
    }
    controls.style.alignSelf = "";
    controls.style.minHeight = tallest + "px";
    showStep(start, true);
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(equalizeSteps, 150);
  });
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", equalizeSteps);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(equalizeSteps);
      });
    });
  }
  window.addEventListener("load", function () {
    window.setTimeout(equalizeSteps, 200);
  });

  function hexToHsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255;
    var g = parseInt(hex.slice(3, 5), 16) / 255;
    var b = parseInt(hex.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b);
    var min = Math.min(r, g, b);
    var h = 0;
    var s = 0;
    var l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }

  function adjFromHex(hex) {
    var c = hexToHsl(hex);
    if (c.s < 0.12) return "Velvet";
    if (c.l > 0.86) return "Sugar";
    if (c.h < 15 || c.h >= 345) return "Molten";
    if (c.h < 40) return "Turbo";
    if (c.h < 65) return "Sunny";
    if (c.h < 160) return "Lucky";
    if (c.h < 200) return "Electric";
    if (c.h < 255) return "Midnight";
    if (c.h < 300) return "Cosmic";
    return "Molten";
  }

  function colorInfo(hex) {
    var preset = colors.filter(function (c) {
      return c.hex.toLowerCase() === hex.toLowerCase();
    })[0];
    return preset || { name: hex.toUpperCase(), hex: hex, adj: adjFromHex(hex) };
  }

  function ovalPath(cx, cy, rx, ry) {
    var k = 0.5522848;
    return "M" + cx + " " + (cy - ry) +
      " C" + (cx + rx * k) + " " + (cy - ry) + " " + (cx + rx) + " " + (cy - ry * k) + " " + (cx + rx) + " " + cy +
      " C" + (cx + rx) + " " + (cy + ry * k) + " " + (cx + rx * k) + " " + (cy + ry) + " " + cx + " " + (cy + ry) +
      " C" + (cx - rx * k) + " " + (cy + ry) + " " + (cx - rx) + " " + (cy + ry * k) + " " + (cx - rx) + " " + cy +
      " C" + (cx - rx) + " " + (cy - ry * k) + " " + (cx - rx * k) + " " + (cy - ry) + " " + cx + " " + (cy - ry) + " Z";
  }

  function bodyPath(shape) {
    var cx = 110;
    var cy = 122;
    var rx = shape.rx;
    var ry = shape.ry;
    if (!shape.egg) return ovalPath(cx, cy, rx, ry);
    var top = cy - ry;
    var bottom = cy + ry;
    return "M" + cx + " " + top +
      " C" + (cx + rx * 0.42) + " " + top + " " + (cx + rx * 0.95) + " " + (cy - ry * 0.55) + " " + (cx + rx) + " " + cy +
      " C" + (cx + rx) + " " + (cy + ry * 0.58) + " " + (cx + rx * 0.55) + " " + bottom + " " + cx + " " + bottom +
      " C" + (cx - rx * 0.55) + " " + bottom + " " + (cx - rx) + " " + (cy + ry * 0.58) + " " + (cx - rx) + " " + cy +
      " C" + (cx - rx * 0.95) + " " + (cy - ry * 0.55) + " " + (cx - rx * 0.42) + " " + top + " " + cx + " " + top + " Z";
  }

  function openEye(x, pupilRadius) {
    var pr = pupilRadius || 7;
    return '<ellipse cx="' + x + '" cy="0" rx="18" ry="23" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="' + x + '" cy="3" r="' + pr + '" fill="' + INK + '"/>' +
      '<circle cx="' + (x - 2) + '" cy="0" r="2" fill="#fff"/>';
  }

  function lidEye(x) {
    return '<path d="M' + (x - 18) + ' 0 A18 23 0 0 0 ' + (x + 18) + ' 0 Z" fill="#fff" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="' + x + '" cy="8" r="7" fill="' + INK + '"/>' +
      '<path d="M' + (x - 18) + ' 0 L' + (x + 18) + ' 0" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
  }

  function eyesSVG(type, cx, cy, scale) {
    var art = "";
    if (type === "cool") {
      art = '<rect x="-46" y="-15" width="38" height="31" rx="10" fill="' + INK + '"/>' +
        '<rect x="8" y="-15" width="38" height="31" rx="10" fill="' + INK + '"/>' +
        '<path d="M-8-5 H8 M-48-9 H-54 M48-9 H54" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M-39-7 L-24-7 M15-7 L30-7" stroke="#fff" stroke-width="4" opacity=".65"/>' +
        '<path d="M-43-32 Q-25-39-8-31 M8-31 Q25-39 43-32" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    } else {
      if (type === "sleepy") art = lidEye(-24) + lidEye(24);
      else if (type === "skeptical") art = openEye(-24, 7) + lidEye(24);
      else art = openEye(-24, type === "surprised" ? 5 : 7) + openEye(24, type === "surprised" ? 5 : 7);

      var browY = type === "surprised" ? -39 : -33;
      if (type === "skeptical") {
        art += '<path d="M-43-28 Q-25-36-7-29 M8-39 Q25-45 43-36" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      } else if (type === "sleepy") {
        art += '<path d="M-43-28 L-8-25 M8-25 L43-28" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      } else {
        art += '<path d="M-43 ' + (browY + 4) + ' Q-25 ' + (browY - 4) + ' -7 ' + (browY + 3) +
          ' M7 ' + (browY + 3) + ' Q25 ' + (browY - 4) + ' 43 ' + (browY + 4) +
          '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      }
      if (type === "lashes") {
        art += '<path d="M-41-12 L-51-20 M-43-4 L-55-7 M41-12 L51-20 M43-4 L55-7" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
      }
    }
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + scale + ')">' + art + '</g>';
  }

  function mouthSVG(type, cx, cy, scale) {
    var art = "";
    if (type === "smirk") {
      art = '<path d="M-32 3 Q-4 22 28-2 Q25-8 34-11" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>';
    } else if (type === "worried") {
      art = '<path d="M-29 5 Q-15-7 0 5 Q15 17 29 4" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>';
    } else if (type === "wow") {
      art = '<ellipse cx="0" cy="7" rx="16" ry="22" fill="#4A0E12" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="0" cy="20" rx="9" ry="6" fill="#E85A6B"/>';
    } else if (type === "lips") {
      art = '<path d="M-31 3 Q-16-11 0-2 Q16-11 31 3 Q16 23 0 20 Q-16 23-31 3 Z" fill="' + INK + '"/>';
    } else {
      var wide = type === "grin" ? 40 : 33;
      var depth = type === "grin" ? 34 : 27;
      art = '<path d="M' + (-wide) + ' -3 Q0-15 ' + wide + ' -3 Q' + (wide * 0.75) + ' ' + depth + ' 0 ' + depth +
        ' Q' + (-wide * 0.75) + ' ' + depth + ' ' + (-wide) + ' -3 Z" fill="#4A0E12" stroke="' + INK + '" stroke-width="4"/>';
      if (type === "grin") {
        art += '<path d="M-32-2 Q0-11 32-2 L27 7 Q0 1-27 7 Z" fill="#fff"/>';
      }
      art += '<ellipse cx="0" cy="' + (depth - 4) + '" rx="15" ry="7" fill="#E85A6B"/>';
    }
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + scale + ')">' + art + '</g>';
  }

  function shapeIcon(id) {
    var art = id === "peanut"
      ? '<ellipse cx="50" cy="36" rx="23" ry="32" transform="rotate(8 50 36)"/>'
      : id === "almond"
        ? '<path d="M50 4 C66 4 80 23 78 40 C76 60 63 68 50 68 C34 68 22 55 24 38 C26 20 36 4 50 4 Z"/>'
        : id === "wide"
          ? '<ellipse cx="50" cy="36" rx="36" ry="23" transform="rotate(5 50 36)"/>'
          : id === "mini"
            ? '<ellipse cx="50" cy="36" rx="23" ry="21" transform="rotate(-7 50 36)"/>'
            : '<ellipse cx="50" cy="36" rx="32" ry="27" transform="rotate(-7 50 36)"/>';
    return '<svg viewBox="0 0 100 72" aria-hidden="true"><g fill="var(--accent)" stroke="' + INK + '" stroke-width="4">' + art + '</g></svg>';
  }

  function partButton(kind, id, label, art, selected) {
    return '<button class="part-option" type="button" data-' + kind + '="' + id + '" aria-pressed="' + selected + '">' +
      '<span class="part-option__art">' + art + '</span><span>' + label + '</span></button>';
  }

  function fillingArt(name, index) {
    var x = index === 1 ? -39 : index === 2 ? 39 : 0;
    var y = index === 1 ? 34 : index === 2 ? -29 : 0;
    var scale = index === 0 ? 1 : 0.43;
    var art = "";
    if (name === "Peanut") {
      art = '<ellipse rx="29" ry="43" transform="rotate(18)" fill="#E7B96E" stroke="#8B5A2B" stroke-width="3"/>' +
        '<path d="M-5-30 Q8-12-3 7 Q-11 22 3 34" fill="none" stroke="#B98545" stroke-width="3"/>';
    } else if (name === "Peanut Butter") {
      art = '<circle r="45" fill="#D99B45"/><path d="M-31-7 C-8-31 31-19 26 4 C21 28-20 25-23 5 C-25-9-4-15 9-5" fill="none" stroke="#F3C778" stroke-width="8" stroke-linecap="round"/>';
    } else if (name === "Crispy") {
      art = '<circle r="47" fill="#6B3A26"/>' +
        '<g fill="#EBCB93"><ellipse cx="-22" cy="-20" rx="9" ry="6"/><ellipse cx="9" cy="-26" rx="8" ry="5"/><ellipse cx="27" cy="-5" rx="9" ry="6"/><ellipse cx="-9" cy="2" rx="8" ry="6"/><ellipse cx="-28" cy="19" rx="9" ry="6"/><ellipse cx="9" cy="25" rx="10" ry="6"/></g>';
    } else if (name === "Caramel") {
      art = '<path d="M-42-12 Q-28-43 2-34 Q36-42 43-10 Q50 20 19 36 Q-10 51-34 25 Q-51 10-42-12 Z" fill="#D9821E" stroke="#9C5712" stroke-width="3"/>' +
        '<path d="M-24-12 Q-3-29 23-12" fill="none" stroke="#F4B64E" stroke-width="7" stroke-linecap="round"/>';
    } else if (name === "Pretzel") {
      art = '<circle r="45" fill="#B66A2A"/><g fill="#F0D8A6" stroke="#A97B45" stroke-width="2"><path d="M-28-25 L-8-31 L-3-13 L-22-8 Z"/><path d="M8-27 L30-17 L20 1 L2-7 Z"/><path d="M-25 8 L-4 4 L2 26 L-19 30 Z"/><path d="M14 9 L35 15 L24 33 L7 27 Z"/></g>';
    } else if (name === "Almond") {
      art = '<path d="M0-45 C24-28 34 4 21 29 C12 46-12 46-22 28 C-35 3-24-28 0-45 Z" fill="#C98E50" stroke="#7D4C27" stroke-width="3"/>' +
        '<path d="M0-31 C-7-9 8 11 0 32" fill="none" stroke="#8D5A31" stroke-width="3"/>';
    } else if (name === "Dark Chocolate") {
      art = '<circle r="47" fill="#3B211A"/><path d="M-28 4 C-12-23 25-19 28 4 C30 24 1 31-14 16" fill="none" stroke="#684334" stroke-width="7" stroke-linecap="round"/>';
    } else if (name === "Fudge Brownie") {
      art = '<circle r="47" fill="#40251C"/><g fill="#25150F"><circle cx="-21" cy="-21" r="7"/><circle cx="13" cy="-25" r="6"/><circle cx="25" cy="8" r="8"/><circle cx="-13" cy="17" r="8"/><circle cx="-29" cy="3" r="5"/></g><g fill="#76503B"><circle cx="-4" cy="-8" r="4"/><circle cx="10" cy="24" r="4"/></g>';
    } else if (name === "Cold Brew") {
      art = '<circle r="47" fill="#3A241C"/><path d="M-31-4 C-9-27 28-19 28 3 C28 24-3 31-20 15 C-32 4-13-9 3-4" fill="none" stroke="#9C6B4F" stroke-width="7" stroke-linecap="round"/>';
    } else if (name === "Strawberry") {
      art = '<circle r="47" fill="#F2A5B5"/><g fill="#D95776"><circle cx="-22" cy="-20" r="4"/><circle cx="8" cy="-27" r="4"/><circle cx="27" cy="-6" r="4"/><circle cx="-9" cy="2" r="4"/><circle cx="-27" cy="19" r="4"/><circle cx="12" cy="24" r="4"/></g>';
    } else if (name === "Coconut") {
      art = '<circle r="47" fill="#F0E2C8"/><g stroke="#9C7452" stroke-width="4" stroke-linecap="round"><path d="M-27-22 L-17-17 M4-28 L14-22 M23-9 L31-3 M-14 0 L-4 5 M-28 19 L-18 24 M8 22 L18 28"/></g>';
    } else {
      art = '<circle r="47" fill="#79462F"/><path d="M-29 2 C-10-24 25-19 29 3 C31 25 0 31-17 15" fill="none" stroke="#9B6445" stroke-width="7" stroke-linecap="round"/>';
    }
    return '<g transform="translate(' + (110 + x) + ' ' + (122 + y) + ') scale(' + scale + ')">' + art + '</g>';
  }

  function outsideSVG(showM) {
    var shape = shapes[state.shape];
    var path = bodyPath(shape);
    var bottom = 122 + shape.ry;
    var mFont = Math.round(shape.rx * 0.95);
    var mMarkup = showM === false ? "" :
      '<text x="110" y="' + (bottom - 8) + '" text-anchor="middle" font-family="Alfa Slab One, Georgia, serif" font-size="' + mFont + '" fill="#fff">m</text>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 270" role="img" aria-label="Outside of your custom M&amp;M">' +
      '<ellipse cx="110" cy="' + (bottom + 15) + '" rx="' + (shape.rx * 0.7) + '" ry="8" fill="' + INK + '" opacity=".1"/>' +
      '<g transform="rotate(' + shape.angle + ' 110 122)">' +
      '<path d="' + path + '" fill="' + state.color.hex + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>' +
      mMarkup +
      eyesSVG(state.eyes, 110, 122 - shape.ry * 0.48, 0.86) +
      mouthSVG(state.mouth, 110, 122 + shape.ry * 0.02, 0.72) +
      '</g></svg>';
  }

  function insideSVG() {
    var shape = shapes[state.shape];
    var path = bodyPath(shape);
    var innerTransform = "translate(110 122) scale(.84) translate(-110 -122)";
    var fillingMarkup = state.fillings.map(function (name, index) {
      return fillingArt(name, index);
    }).join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 270" role="img" aria-label="Cutaway of your custom M&amp;M">' +
      '<defs><clipPath id="designer-cut-clip"><path d="' + path + '" transform="' + innerTransform + '"/></clipPath></defs>' +
      '<g transform="rotate(' + shape.angle + ' 110 122)">' +
      '<path d="' + path + '" fill="' + state.color.hex + '" stroke="' + INK + '" stroke-width="7"/>' +
      '<path d="' + path + '" transform="' + innerTransform + '" fill="#6B3A24" stroke="' + INK + '" stroke-width="4"/>' +
      '<g clip-path="url(#designer-cut-clip)">' + fillingMarkup + '</g>' +
      '<path d="' + path + '" fill="none" stroke="' + INK + '" stroke-width="7"/>' +
      '</g></svg>';
  }

  function updateDesigner() {
    var displayName = state.name.trim() || "My M&M";
    previewName.textContent = displayName;
    formula.textContent = state.color.adj + " " + state.fillings.join(" & ") + " " + sweetWords[state.sweet - 1];
    layers.textContent = "Sugar shell · Chocolate · " + state.fillings.join(" + ");
    outside.innerHTML = outsideSVG();
    inside.innerHTML = insideSVG();
    hint.textContent = "Your creation card includes both views and the full recipe.";
  }

  function renderColors() {
    var wrap = document.getElementById("mixer-colors");
    wrap.innerHTML = colors.map(function (c, i) {
      return '<button class="color-btn" type="button" data-color="' + i + '" style="--c:' + c.hex + '" ' +
        'aria-label="' + c.name + ' shell" aria-pressed="' + (c.hex === state.color.hex) + '"></button>';
    }).join("");
  }

  function renderFillings() {
    var wrap = document.getElementById("mixer-fillings");
    wrap.innerHTML = fillings.map(function (f) {
      return '<button class="chip" type="button" data-filling="' + f + '" aria-pressed="' +
        (state.fillings.indexOf(f) !== -1) + '">' + f + '</button>';
    }).join("");
  }

  function renderSweetness() {
    var wrap = document.getElementById("mixer-sweetness");
    wrap.innerHTML = [1, 2, 3, 4, 5].map(function (n) {
      return '<button class="chip" type="button" data-sweet="' + n + '" aria-label="Sweetness ' + n +
        ' out of 5" aria-pressed="' + (n === state.sweet) + '">' + n + '</button>';
    }).join("");
  }

  function renderParts() {
    document.getElementById("designer-shapes").innerHTML = Object.keys(shapes).map(function (id) {
      return partButton("shape", id, shapes[id].label, shapeIcon(id), id === state.shape);
    }).join("");
    document.getElementById("designer-eyes").innerHTML = eyeTypes.map(function (item) {
      var art = '<svg viewBox="0 0 100 72" aria-hidden="true">' + eyesSVG(item[0], 50, 36, 0.75) + '</svg>';
      return partButton("eye", item[0], item[1], art, item[0] === state.eyes);
    }).join("");
    document.getElementById("designer-mouths").innerHTML = mouthTypes.map(function (item) {
      var art = '<svg viewBox="0 0 100 64" aria-hidden="true">' + mouthSVG(item[0], 50, 26, 0.8) + '</svg>';
      return partButton("mouth", item[0], item[1], art, item[0] === state.mouth);
    }).join("");
  }

  document.getElementById("mixer-colors").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-color]");
    if (!btn) return;
    state.color = colors[Number(btn.dataset.color)];
    customInput.value = state.color.hex;
    renderColors();
    updateDesigner();
  });

  customInput.addEventListener("input", function () {
    state.color = colorInfo(customInput.value);
    renderColors();
    updateDesigner();
  });

  document.getElementById("mixer-fillings").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-filling]");
    if (!btn) return;
    state.fillings = [btn.dataset.filling];
    renderFillings();
    updateDesigner();
  });

  document.getElementById("mixer-sweetness").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-sweet]");
    if (!btn) return;
    state.sweet = Number(btn.dataset.sweet);
    renderSweetness();
    updateDesigner();
  });

  document.getElementById("designer-shapes").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-shape]");
    if (!btn) return;
    state.shape = btn.dataset.shape;
    renderParts();
    updateDesigner();
  });

  document.getElementById("designer-eyes").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-eye]");
    if (!btn) return;
    state.eyes = btn.dataset.eye;
    renderParts();
    updateDesigner();
  });

  document.getElementById("designer-mouths").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-mouth]");
    if (!btn) return;
    state.mouth = btn.dataset.mouth;
    renderParts();
    updateDesigner();
  });

  nameInput.addEventListener("input", function () {
    state.name = nameInput.value;
    updateDesigner();
  });

  backButton.addEventListener("click", function () {
    showStep(currentStep - 1);
  });

  nextButton.addEventListener("click", function () {
    showStep(currentStep + 1);
  });

  document.getElementById("mixer-reset").addEventListener("click", function () {
    state = freshState();
    nameInput.value = state.name;
    customInput.value = state.color.hex;
    renderColors();
    renderFillings();
    renderSweetness();
    renderParts();
    updateDesigner();
    showStep(0);
  });

  function svgToImage(svg) {
    return new Promise(function (resolve, reject) {
      var blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var image = new Image();
      image.onload = function () {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("SVG render failed"));
      };
      image.src = url;
    });
  }

  function ensureCardFonts() {
    if (!document.fonts) return Promise.resolve();
    return Promise.all([
      document.fonts.load('800 56px "Baloo 2"'),
      document.fonts.load('700 23px "Nunito"'),
      document.fonts.load('800 22px "Nunito"'),
      document.fonts.load('400 52px "Alfa Slab One"')
    ]).then(function () { return document.fonts.ready; });
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderCreationCard() {
    var displayName = state.name.trim() || "My M&M";
    var flavorName = state.color.adj + " " + state.fillings[0] + " " + sweetWords[state.sweet - 1];
    var shape = shapes[state.shape];
    return ensureCardFonts()
      .then(function () {
        return Promise.all([svgToImage(outsideSVG(false)), svgToImage(insideSVG())]);
      })
      .then(function (images) {
        var canvas = document.createElement("canvas");
        canvas.width = 1080;
        canvas.height = 1080;
        var ctx = canvas.getContext("2d");
        var ink = INK;
        var muted = "#7C6554";

        ctx.fillStyle = "#FFF3DC";
        ctx.fillRect(0, 0, 1080, 1080);

        roundedRect(ctx, 40, 40, 1000, 130, 28);
        ctx.fillStyle = "#E4002B";
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = ink;
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.font = '400 52px "Alfa Slab One", Georgia, serif';
        ctx.fillText("m&m's", 82, 124);
        ctx.textAlign = "right";
        ctx.font = '800 22px "Nunito", Arial, sans-serif';
        ctx.fillText("FLAVOUR LAB", 994, 113);

        ctx.textAlign = "center";
        ctx.fillStyle = ink;
        var nameSize = 56;
        ctx.font = '800 ' + nameSize + 'px "Baloo 2", Arial, sans-serif';
        while (ctx.measureText(displayName).width > 940 && nameSize > 30) {
          nameSize -= 2;
          ctx.font = '800 ' + nameSize + 'px "Baloo 2", Arial, sans-serif';
        }
        ctx.fillText(displayName, 540, 235);

        ctx.fillStyle = muted;
        ctx.font = '700 23px "Nunito", Arial, sans-serif';
        ctx.fillText(flavorName, 540, 278);

        [[70, 320], [560, 320]].forEach(function (panel) {
          roundedRect(ctx, panel[0], panel[1], 450, 500, 28);
          ctx.fillStyle = "#FFFBF1";
          ctx.fill();
          ctx.lineWidth = 5;
          ctx.strokeStyle = ink;
          ctx.stroke();
        });

        ctx.fillStyle = ink;
        ctx.font = '800 20px "Nunito", Arial, sans-serif';
        ctx.fillText("OUTSIDE", 295, 372);
        ctx.fillText("INSIDE", 785, 372);

        var scale = Math.min(370 / 220, 380 / 270);
        var drawW = 220 * scale;
        var drawH = 270 * scale;
        var imageY = 392 + (380 - drawH) / 2;
        var leftX = 295 - drawW / 2;
        var rightX = 785 - drawW / 2;
        ctx.drawImage(images[0], leftX, imageY, drawW, drawH);
        ctx.drawImage(images[1], rightX, imageY, drawW, drawH);

        var rad = shape.angle * Math.PI / 180;
        var dy = shape.ry - 8;
        var mx = 110 - dy * Math.sin(rad);
        var my = 122 + dy * Math.cos(rad);
        ctx.save();
        ctx.translate(leftX + mx * scale, imageY + my * scale);
        ctx.rotate(rad);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = '400 ' + Math.round(shape.rx * 0.95 * scale) + 'px "Alfa Slab One", Georgia, serif';
        ctx.fillText("m", 0, 0);
        ctx.restore();

        roundedRect(ctx, 70, 850, 940, 140, 24);
        ctx.fillStyle = "#FFFBF1";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = ink;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = muted;
        ctx.font = '800 17px "Nunito", Arial, sans-serif';
        ctx.fillText("THE RECIPE", 104, 892);

        ctx.fillStyle = ink;
        ctx.font = '800 27px "Baloo 2", Arial, sans-serif';
        ctx.fillText(shape.label + " shape · " + state.fillings[0] + " filling", 104, 936);

        ctx.textAlign = "right";
        ctx.fillStyle = muted;
        ctx.font = '800 15px "Nunito", Arial, sans-serif';
        ctx.fillText("SWEETNESS", 1006, 892);

        for (var i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(850 + i * 30, 928, 9, 0, Math.PI * 2);
          ctx.fillStyle = i < state.sweet ? "#E4002B" : "#FFFBF1";
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = ink;
          ctx.stroke();
        }

        ctx.textAlign = "center";
        ctx.fillStyle = muted;
        ctx.font = '700 16px "Nunito", Arial, sans-serif';
        ctx.fillText("Made in the M&M'S Flavor Lab · Independent student brand study", 540, 1040);

        return canvas;
      });
  }

  function creationFilename() {
    var displayName = state.name.trim() || "My M&M";
    return (displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-mms") + "-creation-card";
  }

  function downloadCreation() {
    hint.textContent = "Preparing your creation card…";
    renderCreationCard().then(function (canvas) {
      var link = document.createElement("a");
      link.download = creationFilename() + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      hint.textContent = "Your creation card is ready to save and share.";
    }).catch(function () {
      hint.textContent = "The creation card could not be created. Please try again.";
    });
  }

  document.getElementById("designer-download").addEventListener("click", downloadCreation);

  document.getElementById("designer-share").addEventListener("click", function () {
    var displayName = state.name.trim() || "My M&M";
    var shareText = "Meet “" + displayName + "”, my M&M'S creation: " +
      shapes[state.shape].label + " shape, " + state.fillings[0] + " filling, sweetness " + state.sweet + "/5.";
    hint.textContent = "Preparing your creation to share…";
    renderCreationCard().then(function (canvas) {
      canvas.toBlob(function (blob) {
        if (!blob) {
          hint.textContent = "The creation card could not be created. Please try again.";
          return;
        }
        var file = new File([blob], creationFilename() + ".png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ title: displayName, text: shareText, files: [file] }).then(function () {
            hint.textContent = "Creation shared.";
          }).catch(function (error) {
            if (error.name !== "AbortError") hint.textContent = "Sharing was unavailable. You can download the card instead.";
            else hint.textContent = "Your creation card includes both views and the full recipe.";
          });
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(shareText).then(function () {
            hint.textContent = "Recipe copied. Download the card to share the image too.";
          }).catch(function () {
            hint.textContent = "Sharing is not supported here. Download the creation card instead.";
          });
        } else {
          hint.textContent = "Sharing is not supported here. Download the creation card instead.";
        }
      }, "image/png");
    }).catch(function () {
      hint.textContent = "The creation card could not be created. Please try again.";
    });
  });

  if (grid) {
    grid.innerHTML = flavors.map(function (f) {
      var dots = "";
      for (var i = 0; i < 5; i++) {
        dots += '<i class="' + (i < f.sweet ? "on" : "") + '"></i>';
      }
      return '<article class="card flavor-card" data-type="' + f.type + '" data-reveal>' +
        '<div class="flavor-candy">' + window.mmCandySVG(f.color, 74) + '</div>' +
        '<span class="flavor-type">' + f.label + '</span>' +
        '<h3>' + f.name + '</h3>' +
        '<p class="flavor-note">' + f.note + '</p>' +
        '<div class="sweetness">Sweet <span aria-hidden="true">' + dots + '</span>' +
        '<span class="sweetness__value">' + f.sweet + '/5</span>' +
        '<span class="sr-only">' + f.sweet + ' out of 5</span></div>' +
        '<div class="texture">' + f.texture + '</div>' +
        '</article>';
    }).join("");

    var chips = document.querySelectorAll("[data-filter]");
    var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var value = chip.dataset.filter;
        var shown = 0;
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
        grid.querySelectorAll(".flavor-card").forEach(function (card) {
          var visible = value === "all" || card.dataset.type === value;
          card.hidden = !visible;
          if (visible && !reduceMotionQuery.matches) {
            card.classList.remove("is-popping");
            void card.offsetWidth;
            card.style.setProperty("--pop-i", String(shown));
            card.classList.add("is-popping");
            shown += 1;
          }
        });
      });
    });

    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.1 });
      grid.querySelectorAll("[data-reveal]").forEach(function (el) { io.observe(el); });
    } else {
      grid.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  renderColors();
  renderFillings();
  renderSweetness();
  renderParts();
  customInput.value = state.color.hex;
  updateDesigner();
  showStep(0);
  equalizeSteps();
})();
