/* =========================================================
   Characters page — renders the crew from shared artwork
   ========================================================= */
(function () {
  "use strict";

  var grid = document.getElementById("crew-grid");
  if (!grid || !window.mmCrew) return;

  grid.innerHTML = window.mmCrew.map(function (c) {
    return '<article class="card char-card" style="--tilt:' + c.tilt + '" data-reveal>' +
      '<div class="char-figure">' + window.mmCharacterSVG(c) + '</div>' +
      '<h2>' + c.name + '</h2>' +
      '<p class="char-role">' + c.role + '</p>' +
      '<p class="char-tagline">' + c.tagline + '</p>' +
      '<details class="char-file">' +
      '<summary>Official personality profile</summary>' +
      '<div class="char-file__body">' +
      '<p class="char-quote">' + c.quote + '</p>' +
      '<p>' + c.story + '</p>' +
      '<ul class="traits">' + c.traits.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
      '</div>' +
      '</details>' +
      '</article>';
  }).join('');

  /* reveal injected cards */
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
})();
