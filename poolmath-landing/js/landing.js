/* ============================================================
   PoolMath Landing — vanilla JS interactions
   No libraries. Everything degrades gracefully without JS:
   all content is visible by default; JS only adds reveal motion
   and expand/collapse niceties.
   ============================================================ */

(function () {
  "use strict";

  var root = document.querySelector(".pm-landing");
  if (!root) return;

  function motionOK() {
    return (
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      root.getAttribute("data-pm-motion") !== "off"
    );
  }

  /* ---------- scroll reveal ---------- */
  var revealed = document.querySelectorAll(".pm-reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("pm-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealed.forEach(function (el) { io.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add("pm-in"); });
  }

  /* ---------- smooth anchor scroll (See How It Works) ---------- */
  document.querySelectorAll(".pm-landing a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.getElementById(a.getAttribute("href").slice(1));
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 20;
      window.scrollTo({ top: top, behavior: motionOK() ? "smooth" : "auto" });
    });
  });

  /* ---------- comparison emphasis ---------- */
  var compare = document.querySelector(".pm-compare");
  if (compare) {
    var cards = compare.querySelectorAll(".pm-compare-card");
    function setActive(card) {
      cards.forEach(function (c) {
        var on = c === card;
        c.classList.toggle("pm-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      compare.classList.toggle("pm-has-active", !!card);
    }
    function toggleCard(card) {
      setActive(card.classList.contains("pm-active") ? null : card);
    }
    cards.forEach(function (card) {
      card.addEventListener("mouseenter", function () { setActive(card); });
      card.addEventListener("focus", function () { setActive(card); });
      card.addEventListener("click", function () { toggleCard(card); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleCard(card); }
      });
    });
    compare.addEventListener("mouseleave", function () { setActive(null); });
  }

  /* feature cards are static now (icon + title + always-visible text) — no JS needed */

  /* ---------- screen showcase ---------- */
  var explorer = document.querySelector(".pm-explorer");
  if (explorer) {
    var tabs = Array.prototype.slice.call(explorer.querySelectorAll(".pm-showcase-tab"));
    var stage = explorer.querySelector(".pm-stage");
    var frontImg = explorer.querySelector(".pm-stage-front img");
    var backBtn = explorer.querySelector(".pm-stage-back");
    var backImg = backBtn.querySelector("img");
    var countEl = explorer.querySelector(".pm-stage-count");
    var current = 0;
    var swapTimer = null;

    function pad(n) { return (n < 9 ? "0" : "") + (n + 1); }

    function render() {
      var tab = tabs[current];
      var next = tabs[(current + 1) % tabs.length];
      frontImg.src = tab.getAttribute("data-img");
      frontImg.alt = "PoolMath " + tab.querySelector("h3").textContent + " screen";
      backImg.src = next.getAttribute("data-img");
      backBtn.setAttribute("aria-label", "Show " + next.querySelector("h3").textContent + " screen");
      countEl.textContent = pad(current) + "\u2009/\u2009" + pad(tabs.length - 1);
      tabs.forEach(function (t, i) {
        t.classList.toggle("pm-active", i === current);
        t.setAttribute("aria-pressed", i === current ? "true" : "false");
      });
    }

    function goTo(i) {
      var idx = (i + tabs.length) % tabs.length;
      if (idx === current) return;
      current = idx;
      if (motionOK()) {
        stage.classList.add("pm-swapping");
        clearTimeout(swapTimer);
        swapTimer = setTimeout(function () {
          render();
          stage.classList.remove("pm-swapping");
        }, 240);
      } else {
        render();
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { goTo(i); });
    });

    backBtn.addEventListener("click", function () { goTo(current + 1); });

    explorer.querySelectorAll(".pm-explorer-arrow").forEach(function (a) {
      a.addEventListener("click", function () {
        goTo(current + Number(a.getAttribute("data-dir")));
      });
    });

    // preload all screens so swaps are instant
    tabs.forEach(function (t) {
      var img = new Image();
      img.src = t.getAttribute("data-img");
    });
  }

  /* ---------- expandable walkthrough (alternating step rows) ---------- */
  document.querySelectorAll(".pm-walk-row").forEach(function (row) {
    var toggle = row.querySelector(".pm-walk-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", function () {
      var open = row.classList.toggle("pm-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll(".pm-faq-item");
  faqItems.forEach(function (item) {
    var q = item.querySelector(".pm-faq-q");
    if (!q) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("pm-open");
      faqItems.forEach(function (other) {
        other.classList.remove("pm-open");
        var oq = other.querySelector(".pm-faq-q");
        if (oq) oq.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("pm-open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- count-up stats ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    function animateCount(el) {
      if (el.hasAttribute("data-plain") || !motionOK()) return; // years stay literal; reduced-motion shows final
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var dur = 1400;
      var start = null;
      function frame(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(frame);
        else el.textContent = target.toFixed(decimals) + suffix;
      }
      el.textContent = (0).toFixed(decimals) + suffix;
      requestAnimationFrame(frame);
    }
    if ("IntersectionObserver" in window) {
      var cIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cIO.observe(c); });
    }
  }
})();
