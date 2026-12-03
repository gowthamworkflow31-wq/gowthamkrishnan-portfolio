(function () {
  'use strict';

  /* =====================================================
     1. HERO: DOUBLE WAVE ON CLICK (all devices)
     ===================================================== */
  function initWave(hero) {
    hero.addEventListener('click', function (e) {
      var rect = hero.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;

      ['first', 'second'].forEach(function (cls) {
        var wave = document.createElement('span');
        wave.className = 'wave' + (cls === 'second' ? ' second' : '');
        wave.style.left = x + 'px';
        wave.style.top  = y + 'px';
        hero.appendChild(wave);
        wave.addEventListener('animationend', function () { wave.remove(); });
      });
    });
  }

  /* =====================================================
     2. HERO: WING CURSOR (hover devices only)
     ===================================================== */
  function initWings(hero, wings) {
    if (!wings || window.matchMedia('(hover: none)').matches) return;

    var x = -200, y = -200, tx = -200, ty = -200, raf;

    function loop() {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      wings.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
      raf = requestAnimationFrame(loop);
    }

    hero.addEventListener('mouseenter', function (e) {
      tx = x = e.clientX;
      ty = y = e.clientY;
      wings.classList.add('show');
      cancelAnimationFrame(raf);
      loop();
    });

    hero.addEventListener('mousemove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
    });

    hero.addEventListener('mouseleave', function () {
      wings.classList.remove('show');
      cancelAnimationFrame(raf);
    });
  }

  /* =====================================================
     3. TOP LINKS DROPDOWN (tap to open on touch, Esc to close)
     ===================================================== */
  function initDropdowns() {
    var items = document.querySelectorAll('.top-links .has-menu');
    if (!items.length) return;
    var touch = window.matchMedia('(hover: none)');

    function closeAll() {
      items.forEach(function (i) {
        i.classList.remove('open');
        var t = i.querySelector('.trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }

    items.forEach(function (item) {
      var trigger = item.querySelector('.trigger');
      if (!trigger) return;

      trigger.addEventListener('click', function (e) {
        if (!touch.matches) return;        /* desktop: link behaves normally */
        e.preventDefault();
        var wasOpen = item.classList.contains('open');
        closeAll();
        if (!wasOpen) {
          item.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.has-menu')) closeAll();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAll();
        if (document.activeElement) document.activeElement.blur();
      }
    });
  }

  /* =====================================================
     4. VIDEO NETWORK (connecting lines + play when visible)
     ===================================================== */
  function initNetwork() {
    var net = document.getElementById('net');
    if (!net) return;

    var svg   = net.querySelector('svg');
    var nodes = Array.prototype.slice.call(net.querySelectorAll('.node'));
    var NS    = 'http://www.w3.org/2000/svg';
    if (!svg || !nodes.length) return;

    /* which circles connect (HTML order, starting at 0) */
    var links = [[1,0],[1,3],[0,2],[0,4],[0,5],[2,4],[3,5],[3,6],[5,7],[4,7]];
    var GAP = 1.2;                          /* space between line end and circle edge */

    function get(n, v) { return parseFloat(n.style.getPropertyValue(v)); }

    links.forEach(function (pair) {
      var A = nodes[pair[0]], B = nodes[pair[1]];
      if (!A || !B) return;

      var ax = get(A, '--x'), ay = get(A, '--y'), ar = get(A, '--d') / 2;
      var bx = get(B, '--x'), by = get(B, '--y'), br = get(B, '--d') / 2;
      var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
      if (!len) return;
      var ux = dx / len, uy = dy / len;

      var x1 = ax + ux * (ar + GAP), y1 = ay + uy * (ar + GAP);
      var x2 = bx - ux * (br + GAP), y2 = by - uy * (br + GAP);

      var line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', x1); line.setAttribute('y1', y1);
      line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      svg.appendChild(line);

      /* small accent dots at both ends */
      [[x1, y1], [x2, y2]].forEach(function (p) {
        var dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('class', 'dot');
        dot.setAttribute('cx', p[0]);
        dot.setAttribute('cy', p[1]);
        dot.setAttribute('r', 0.6);
        svg.appendChild(dot);
      });
    });

    /* play videos only while visible (saves CPU/battery) */
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target.querySelector('video');
        if (!v) return;
        if (e.isIntersecting) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* =====================================================
     START EVERYTHING (each part is isolated, so one
     failure can't stop the others)
     ===================================================== */
  function start() {
    var hero  = document.querySelector('.hero');
    var wings = document.getElementById('wingCursor');

    try { if (hero) { initWave(hero); initWings(hero, wings); } }
    catch (err) { console.error('Hero effects failed:', err); }

    try { initDropdowns(); }
    catch (err) { console.error('Dropdowns failed:', err); }

    try { initNetwork(); }
    catch (err) { console.error('Video network failed:', err); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();


(function () {
  var data = {
    hero: {
      title: "Grow your brand on social media",
      intro: "We manage your social presence from first post to monthly report, so your brand looks consistent and keeps growing.",
      list: ["Profiles set up and refreshed for every platform", "A content calendar built around your goals", "One team handling creative, posting and reporting"]
    },
    what: {
      title: "What we do",
      intro: "Everything your social channels need, handled in one place.",
      list: ["Strategy and content planning", "Design, video and copy for every post", "Publishing and scheduling", "Community engagement and replies", "Paid ads and audience growth", "Monthly performance reports"]
    },
    why: {
      title: "Why choose VYTA",
      intro: "We are a creative media partner first, so your content is made to look and sound like your brand.",
      list: ["Brand-focused strategy, not generic posting", "Production and post-production under one creative direction", "Growth you can measure in clear reports"]
    },
    process: {
      title: "Our process",
      intro: "A simple five-step cycle that keeps improving your results.",
      list: ["Understand: your brand, audience and goals", "Plan: platforms, themes and a content calendar", "Create: designs, videos and captions", "Publish: scheduled and posted on time", "Optimize: review results and refine the next month"]
    }
  };

  var dlg = document.getElementById("smDialog");
  var title = document.getElementById("smTitle");
  var intro = document.getElementById("smIntro");
  var list = document.getElementById("smList");

  document.querySelectorAll(".sm-card").forEach(function (card) {
    card.addEventListener("click", function () {
      var d = data[card.dataset.key];
      title.textContent = d.title;
      intro.textContent = d.intro;
      list.innerHTML = "";
      d.list.forEach(function (item) {
        var li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
      });
      dlg.showModal();
    });
  });

  // close with the X button, a click on the dark backdrop, or the CTA link
  dlg.querySelector(".sm-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  document.getElementById("smCta").addEventListener("click", function () { dlg.close(); });
})();