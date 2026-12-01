/* Shellby Legal: no dependencies.
   Scroll-spy TOC with a tracking yolk dot, section reveals. */

(function () {
  "use strict";

  /* Reveal animations only apply when this script runs. Without it, every
     section stays visible: a legal page must never depend on JS to be read. */
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header hairline once the page scrolls */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* Reveal sections */
  var revealables = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      var batch = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = (batch++ % 4) * 45 + "ms";
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Scroll-spy: highlight the section crossing the reading line, move the dot */
  var toc = document.querySelector(".toc");
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var sections = links
      .map(function (link) {
        return document.getElementById(decodeURIComponent(link.hash.slice(1)));
      })
      .filter(Boolean);
    var dot = toc.querySelector(".toc-dot");
    var rail = toc.querySelector(".toc-rail");
    var current = null;
    var picked = -1; // the contents link last chosen, until the reader scrolls on their own

    function placeDot(link) {
      if (!dot || !rail || !link) return;
      var y = link.offsetTop + link.offsetHeight / 2 - dot.offsetHeight / 2;
      dot.style.transform = "translateY(" + y + "px)";
    }

    function setActive(index) {
      if (index === current) return;
      current = index;
      links.forEach(function (link, i) {
        if (i === index) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      placeDot(links[index]);
    }

    var ticking = false;
    function updateSpy() {
      ticking = false;
      var line = window.scrollY + Math.min(window.innerHeight * 0.28, 220);
      var index = 0;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= line) index = i;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
        // At the very bottom the reading line cannot reach the last sections: show the one
        // the reader picked, or the last one when they scrolled there.
        index = picked >= 0 ? picked : sections.length - 1;
      }
      setActive(index);
    }

    function requestSpy() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateSpy);
    }

    links.forEach(function (link, i) {
      link.addEventListener("click", function () { picked = i; setActive(i); });
    });
    ["wheel", "touchstart", "keydown"].forEach(function (type) {
      window.addEventListener(type, function () { picked = -1; }, { passive: true });
    });
    window.addEventListener("scroll", requestSpy, { passive: true });
    window.addEventListener("resize", function () { placeDot(links[current]); });
    updateSpy();
  }

  /* Mobile contents: close after picking a section */
  document.querySelectorAll(".toc-mobile a").forEach(function (link) {
    link.addEventListener("click", function () {
      var details = link.closest("details");
      if (details) details.open = false;
    });
  });

})();
