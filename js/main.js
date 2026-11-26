(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SITE = window.SITE || { heroSlides: [], portfolio: [] };
  var ACCENT = 0x22c7d6;
  var pad = function (n) { return String(n).padStart(2, '0'); };

  /* ── ANO ── */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── MARQUEES: duplica o conteúdo para o loop ficar contínuo ── */
  ['#brandTrack', '#kwTrack'].forEach(function (sel) {
    var t = $(sel);
    if (!t) return;
    Array.prototype.slice.call(t.children).forEach(function (el) {
      var c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      t.appendChild(c);
    });
  });

  /* ── HERO: fotos em crossfade com Ken Burns ── */
  var slidesWrap = $('#heroSlides');
  var slides = (SITE.heroSlides || []).map(function (src) {
    var d = document.createElement('div');
    d.className = 'hero-slide';
    d.style.backgroundImage = "url('" + src + "')";
    slidesWrap.appendChild(d);
    return d;
  });
  var slideIdx = 0;
  function showSlide(i) {
    slides.forEach(function (s, k) {
      if (k === i) return;
      if (s.classList.contains('active')) s.classList.replace('active', 'leaving');
      else s.classList.remove('leaving');
    });
    var next = slides[i];
    next.classList.remove('leaving', 'active');
    void next.offsetWidth; // reinicia a animação
    next.classList.add('active');
  }
  if (slides.length) showSlide(0);
  var slideTimer = null;
  function startSlides() {
    if (slides.length < 2 || slideTimer) return;
    slideTimer = setInterval(function () {
      slideIdx = (slideIdx + 1) % slides.length;
      showSlide(slideIdx);
    }, 6500);
  }

  /* ── PARTÍCULAS NO HERO ── */
  (function () {
    var canvas = $('#particles-canvas');
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, parts = [], visible = true, running = false;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.offsetWidth; H = canvas.offsetHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    for (var i = 0; i < 70; i++) {
      parts.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.8 + 0.4,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -Math.random() * 0.35 - 0.05,
        a: Math.random() * 0.5 + 0.1
      });
    }
    function draw() {
      if (!visible) { running = false; return; }
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34,199,214,' + p.a + ')';
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      });
      requestAnimationFrame(draw);
    }
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible && !running) { running = true; draw(); }
    }).observe(canvas);
  })();

  /* ── TYPEWRITER ── */
  function startTypewriter() {
    var el = $('#typewriter');
    if (!el) return;
    var text = el.getAttribute('data-text') || '';
    if (reduceMotion) { el.textContent = text; return; }
    var i = 0;
    (function type() {
      el.textContent = text.slice(0, i);
      if (i++ < text.length) setTimeout(type, 45);
    })();
  }

  /* ── LOADER: clique para entrar ── */
  var loader = $('#loader');
  var entered = false;
  function enter() {
    if (entered) return;
    entered = true;
    loader.classList.add('hidden');
    document.body.classList.remove('loading');
    setTimeout(startTypewriter, 500);
    startSlides();
    setTimeout(function () { loader.remove(); }, 1100);
  }
  loader.addEventListener('click', enter);
  loader.focus({ preventScroll: true });

  /* ── MENU ── */
  var overlay = $('#overlay');
  var menuBtn = $('#menuBtn');
  function setMenu(open) {
    overlay.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) $('#overlayClose').focus();
  }
  menuBtn.addEventListener('click', function () { setMenu(true); });
  $('#overlayClose').addEventListener('click', function () { setMenu(false); menuBtn.focus(); });
  $$('.overlay-nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ── PROGRESSO DO SCROLL ── */
  var pctEl = $('#scrollPct'), lineEl = $('#scrollLine');
  var ticking = false;
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    pctEl.textContent = Math.round(p * 100);
    lineEl.style.width = (p * 100) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ── CURSOR NEON + SPOTLIGHT (só com mouse) ── */
  if (finePointer) {
    document.body.classList.add('cursor-on');
    var dot = $('#cursorDot'), spot = $('#spotlight');
    var lastTrail = 0;
    document.addEventListener('mousemove', function (e) {
      dot.style.opacity = '1';
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      spot.style.left = e.clientX + 'px';
      spot.style.top = e.clientY + 'px';
      spot.style.opacity = '1';
      var now = performance.now();
      if (!reduceMotion && now - lastTrail > 22) {
        lastTrail = now;
        var t = document.createElement('div');
        var s = Math.random() * 4 + 3;
        t.className = 'cursor-trail';
        t.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:' + s + 'px;height:' + s + 'px';
        document.body.appendChild(t);
        t.addEventListener('animationend', function () { t.remove(); });
      }
    });
    document.addEventListener('mouseleave', function () { spot.style.opacity = '0'; dot.style.opacity = '0'; });
    var hoverSel = 'a, button, .highlight, .pc-item';
    document.addEventListener('mouseover', function (e) {
      dot.classList.toggle('big', !!(e.target.closest && e.target.closest(hoverSel)));
    });
  }

  /* ── REVEAL NO SCROLL ── */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .section-title').forEach(function (el) { io.observe(el); });

  /* ── BOTÕES MAGNÉTICOS ── */
  if (finePointer) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.35;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      });
      el.addEventListener('mouseenter', function () { el.style.transition = 'transform .1s ease'; });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .4s cubic-bezier(.25,.46,.45,.94)';
        el.style.transform = 'translate(0,0)';
      });
    });
  }

  /* ── LENTE: "desfoca e foca" ao sair do hover ── */
  function lensOut(container, target) {
    if (!container || !target) return;
    container.addEventListener('mouseleave', function () {
      target.classList.remove('lens-out');
      void target.offsetWidth;
      target.classList.add('lens-out');
    });
    target.addEventListener('animationend', function (e) {
      if (e.animationName.indexOf('Out') > -1) target.classList.remove('lens-out');
    });
  }
  $$('.highlight').forEach(function (h) { lensOut(h, $('.highlight-bg', h)); });
  lensOut($('.about-photo'), $('.about-photo img'));

  /* ── PLAYER (embed do Instagram) ── */
  var modal = $('#videoModal'), igFrame = $('#igFrame'), igOpen = $('#igOpen'), modalTitle = $('#videoModalTitle');
  var flashEl = $('#videoFlash');
  var lastFocus = null, fitted = false;

  function flash() {
    if (reduceMotion) return;
    flashEl.classList.remove('flash');
    void flashEl.offsetWidth;
    flashEl.classList.add('flash');
  }

  function openVideo(ig, title) {
    lastFocus = document.activeElement;
    flash();
    var url = 'https://www.instagram.com/' + ig.replace(/^\/|\/$/g, '') + '/';
    var f = document.createElement('iframe');
    f.src = url + 'embed/';
    f.title = title || 'Vídeo no Instagram';
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; clipboard-write; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('scrolling', 'no');
    igFrame.style.width = '';
    igFrame.innerHTML = '';
    igFrame.appendChild(f);
    igFrame.scrollTop = 0;
    fitted = false;
    igOpen.href = url;
    modalTitle.textContent = '// ' + (title || '');
    modal.classList.add('open');
    document.body.classList.add('modal-open');
    setTimeout(function () { $('#videoModalClose').focus({ preventScroll: true }); }, 50);
  }
  function closeVideo() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(function () { if (!modal.classList.contains('open')) igFrame.innerHTML = ''; }, 400);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $('#videoModalClose').addEventListener('click', closeVideo);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });

  // o embed do Instagram informa a própria altura via postMessage ("MEASURE")
  window.addEventListener('message', function (e) {
    if (!/^https:\/\/www\.instagram\.com$/.test(e.origin)) return;
    var d = e.data;
    try { if (typeof d === 'string') d = JSON.parse(d); } catch (err) { return; }
    if (!d || d.type !== 'MEASURE' || !d.details || !d.details.height) return;
    var iframe = $('iframe', igFrame);
    if (!iframe) return;
    var h = d.details.height;
    iframe.style.height = h + 'px';
    // na primeira medida, estreita o player para o vídeo caber inteiro na tela
    if (!fitted) {
      fitted = true;
      var avail = window.innerHeight - 150;
      var w = igFrame.clientWidth;
      if (h > avail && w > 300) {
        var chrome = 210; // cabeçalho + rodapé do embed (aprox.)
        var nw = Math.max(300, Math.floor(w * (avail - chrome) / Math.max(1, h - chrome)));
        igFrame.style.width = nw + 'px';
      }
    }
  });

  $$('.highlight').forEach(function (h) {
    h.addEventListener('click', function () { openVideo(h.getAttribute('data-ig'), h.getAttribute('data-title')); });
  });

  /* ── LIGHTBOX (fotografia) ── */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  var pcItems = $$('.pc-item');
  var lbIdx = 0, lbLastFocus = null;
  function lbShow(i) {
    lbIdx = (i + pcItems.length) % pcItems.length;
    var img = $('img', pcItems[lbIdx]);
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt;
    lbCap.textContent = $('figcaption', pcItems[lbIdx]).textContent;
  }
  function lbOpen(i) {
    lbLastFocus = document.activeElement;
    lbShow(i);
    lb.classList.add('open');
    document.body.classList.add('modal-open');
    $('#lbClose').focus({ preventScroll: true });
  }
  function lbClose() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    document.body.classList.remove('modal-open');
    if (lbLastFocus) lbLastFocus.focus({ preventScroll: true });
  }
  pcItems.forEach(function (it, i) {
    it.addEventListener('click', function () { lbOpen(i); });
    it.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(i); }
    });
  });
  $('#lbClose').addEventListener('click', lbClose);
  $('#lbPrev').addEventListener('click', function () { lbShow(lbIdx - 1); });
  $('#lbNext').addEventListener('click', function () { lbShow(lbIdx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });

  /* ── TECLADO ── */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lb.classList.contains('open')) lbClose();
      else if (modal.classList.contains('open')) closeVideo();
      else if (overlay.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    } else if (lb.classList.contains('open')) {
      if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    }
  });

  /* ── PORTFÓLIO EM ESPIRAL (3D) ── */
  (function () {
    var P = SITE.portfolio || [];
    var N = P.length;
    var track = $('#spiralTrack'), stage = $('#spiralStage'), canvas = $('#spiralCanvas');
    var bgA = $('#spiralBgA'), bgB = $('#spiralBgB'), hit = $('#spiralHit');
    var catEl = $('#spiralCat'), titleEl = $('#spiralTitle'), idxEl = $('#spiralIdx');
    if (!track || !N) return;
    $('#spiralTotal').textContent = pad(N);

    var CARD_W = 1.6, CARD_H = 2.84, SCALE_ACTIVE = 1.14;
    var RADIUS = 3.7, V_STEP = 3.1, TWIST = 1.15, CAM_Z = 10.4, FOV = 50;

    var three = null, active = -1, bgFront = false, cur = 0, inView = false, running = false;

    function webglOK() {
      try {
        var c = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
      } catch (e) { return false; }
    }

    function loadThree(ok, fail) {
      if (window.THREE) return ok();
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      s.onload = ok;
      s.onerror = fail;
      document.head.appendChild(s);
    }

    function progress() {
      var r = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    }

    function setActive(i) {
      if (i === active) return;
      active = i;
      var v = P[i];
      var incoming = bgFront ? bgA : bgB;
      var outgoing = bgFront ? bgB : bgA;
      incoming.style.backgroundImage = "url('" + v.cover + "')";
      incoming.classList.add('show');
      outgoing.classList.remove('show');
      bgFront = !bgFront;
      idxEl.textContent = pad(i + 1);
      [catEl, titleEl].forEach(function (el) { el.style.opacity = 0; el.style.transform = 'translateY(8px)'; });
      setTimeout(function () {
        catEl.textContent = v.cat;
        titleEl.textContent = v.title;
        [catEl, titleEl].forEach(function (el) { el.style.opacity = 1; el.style.transform = 'translateY(0)'; });
      }, 160);
      hit.setAttribute('aria-label', 'Assistir: ' + v.title);
    }

    function build() {
      var T = window.THREE;
      var scene = new T.Scene();
      scene.fog = new T.FogExp2(0x000000, 0.06);
      var camera = new T.PerspectiveCamera(FOV, 1, 0.1, 200);
      var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      var group = new T.Group();
      scene.add(group);

      var texLoader = new T.TextureLoader();
      var maxAniso = renderer.capabilities.getMaxAnisotropy();
      var cards = P.map(function (p, i) {
        var a = i * TWIST, y = -i * V_STEP;
        var geo = new T.PlaneGeometry(CARD_W, CARD_H);
        var tex = texLoader.load(p.cover);
        tex.anisotropy = maxAniso;
        var mat = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide, transparent: true });
        var m = new T.Mesh(geo, mat);
        m.position.set(Math.cos(a) * RADIUS, y, Math.sin(a) * RADIUS);
        m.lookAt(0, y, 0);
        m.rotateY(Math.PI);
        m.renderOrder = 2;
        var edge = new T.LineSegments(
          new T.EdgesGeometry(geo),
          new T.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.5 })
        );
        edge.renderOrder = 3;
        m.add(edge);
        group.add(m);
        return { m: m, edge: edge };
      });

      // fita da espiral (sempre atrás dos cards)
      var pts = [];
      for (var t = -0.7; t <= N - 1 + 0.7; t += 0.04) {
        var a = t * TWIST;
        pts.push(new T.Vector3(Math.cos(a) * (RADIUS - 0.9), -t * V_STEP, Math.sin(a) * (RADIUS - 0.9)));
      }
      var tube = new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(pts), 420, 0.022, 8, false),
        new T.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.35, depthTest: false })
      );
      tube.renderOrder = 0;
      group.add(tube);

      // poeira de maresia
      var cnt = 280, arr = new Float32Array(cnt * 3);
      for (var k = 0; k < cnt; k++) {
        arr[k * 3] = (Math.random() - 0.5) * 16;
        arr[k * 3 + 1] = 5 - Math.random() * (N * V_STEP + 10);
        arr[k * 3 + 2] = (Math.random() - 0.5) * 16;
      }
      var pg = new T.BufferGeometry();
      pg.setAttribute('position', new T.BufferAttribute(arr, 3));
      var dust = new T.Points(pg, new T.PointsMaterial({ color: ACCENT, size: 0.045, transparent: true, opacity: 0.5 }));
      group.add(dust);

      three = { T: T, scene: scene, camera: camera, renderer: renderer, group: group, cards: cards, dust: dust };
      resize();
    }

    function resize() {
      if (!three) return;
      var w = stage.clientWidth || window.innerWidth;
      var h = stage.clientHeight || window.innerHeight;
      var cam = three.camera;
      three.renderer.setSize(w, h, false);
      cam.aspect = w / h;
      var tanHalf = Math.tan((FOV / 2) * Math.PI / 180);
      // em telas estreitas (celular em pé) afasta a câmera para o card caber
      var camZ = CAM_Z;
      var needW = (CARD_W * SCALE_ACTIVE) / 0.74;
      var visW = 2 * (CAM_Z - RADIUS) * tanHalf * cam.aspect;
      if (visW < needW) camZ = RADIUS + needW / (2 * tanHalf * cam.aspect);
      cam.position.set(0, 0, camZ);
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      // área clicável = tamanho do card ativo na tela
      var pxPerUnit = h / (2 * (camZ - RADIUS) * tanHalf);
      hit.style.width = Math.round(CARD_W * SCALE_ACTIVE * pxPerUnit) + 'px';
      hit.style.height = Math.round(CARD_H * SCALE_ACTIVE * pxPerUnit) + 'px';
    }
    window.addEventListener('resize', resize);

    function frame() {
      if (!inView || !three) { running = false; return; }
      var target = progress() * (N - 1);
      cur += (target - cur) * 0.1;
      if (Math.abs(target - cur) < 0.0005) cur = target;

      var g = three.group;
      g.position.y = cur * V_STEP;
      g.rotation.y = cur * TWIST - Math.PI / 2;
      three.dust.rotation.y += 0.0007;

      var nearest = Math.max(0, Math.min(N - 1, Math.round(cur)));
      setActive(nearest);
      hit.classList.toggle('ready', Math.abs(cur - nearest) < 0.18);

      three.cards.forEach(function (c, i) {
        var d = Math.abs(i - cur);
        c.m.material.opacity = Math.max(0.08, 1 - d * 0.55);
        c.edge.material.opacity = Math.max(0.06, 0.55 - d * 0.4);
        c.m.scale.setScalar(1 + Math.max(0, 1 - d) * (SCALE_ACTIVE - 1));
      });
      three.renderer.render(three.scene, three.camera);
      requestAnimationFrame(frame);
    }
    function startLoop() {
      if (!running && inView && three) { running = true; requestAnimationFrame(frame); }
    }

    function goTo(i) {
      i = Math.max(0, Math.min(N - 1, i));
      var top = track.getBoundingClientRect().top + window.scrollY;
      var total = track.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + total * (N > 1 ? i / (N - 1) : 0) + 1, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    $('#spiralPrev').addEventListener('click', function () { goTo((active < 0 ? 0 : active) - 1); });
    $('#spiralNext').addEventListener('click', function () { goTo((active < 0 ? 0 : active) + 1); });
    hit.addEventListener('click', function () {
      var v = P[Math.max(0, active)];
      openVideo(v.ig, v.title);
    });

    function fallback() {
      track.style.height = 'auto';
      stage.style.position = 'relative';
      stage.style.height = 'auto';
      stage.innerHTML = '';
      var label = document.createElement('h2');
      label.className = 'spiral-label';
      label.textContent = 'Portfólio';
      var grid = document.createElement('div');
      grid.className = 'spiral-fallback';
      P.forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.style.backgroundImage = "url('" + p.cover + "')";
        var s = document.createElement('span');
        s.textContent = p.title;
        b.appendChild(s);
        b.addEventListener('click', function () { openVideo(p.ig, p.title); });
        grid.appendChild(b);
      });
      stage.appendChild(label);
      stage.appendChild(grid);
    }

    setActive(0);

    // só carrega o Three.js quando o portfólio estiver chegando
    var started = false;
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView && !started) {
        started = true;
        if (!webglOK()) { fallback(); return; }
        loadThree(function () {
          try { build(); startLoop(); } catch (e) { fallback(); }
        }, fallback);
      }
      startLoop();
    }, { rootMargin: '600px 0px' }).observe(track);
  })();
})();
