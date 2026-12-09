/* =============================================================================
   Hero 3D — Three.js r160, pinned CDN build (ES module, loaded with import()).
   One wireframe lattice, its vertices, a glow ring and a dust field.
   Ambient only: it sits behind the copy, pauses when off-screen or hidden, and
   renders a single still frame when the visitor asks for reduced motion.
   If WebGL or the CDN is unavailable the hero keeps its CSS gradient
   (html.no-webgl) and nothing breaks.
   ============================================================================= */
(function () {
  'use strict';

  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
  var canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  var root = document.documentElement;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobile = window.matchMedia('(max-width: 620px)').matches;
  var cores = navigator.hardwareConcurrency || 4;
  var lowPower = mobile || cores <= 4;

  var THREE = null;
  var renderer = null;
  var scene, camera, group, dust, ring;
  var running = false;
  var rafId = 0;
  var clock = null;
  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  var scrollY = 0;

  /* soft round sprite so points read as glows, not squares */
  function dotTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();
    var tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ---------- build ---------- */
  function build() {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: !lowPower,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    if (THREE.SRGBColorSpace && 'outputColorSpace' in renderer) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06070d, 0.085);

    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.set(0, 0, 7.2);

    group = new THREE.Group();
    group.position.set(mobile ? 0 : 1.4, mobile ? 0.3 : 0.05, 0);
    scene.add(group);

    var accent = new THREE.Color(0x5eead4);
    var violet = new THREE.Color(0xa78bfa);
    var sprite = dotTexture();

    /* wireframe shell */
    var shell = new THREE.IcosahedronGeometry(1.9, 1);
    group.add(new THREE.LineSegments(
      new THREE.WireframeGeometry(shell),
      new THREE.LineBasicMaterial({
        color: accent, transparent: true, opacity: 0.34, depthWrite: false
      })
    ));
    shell.dispose();

    /* the shell's own vertices, as bright points */
    var shellPts = new THREE.IcosahedronGeometry(1.9, 2);
    var dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', shellPts.attributes.position.clone());
    group.add(new THREE.Points(dotGeo, new THREE.PointsMaterial({
      color: 0xffffff, size: 0.075, map: sprite, transparent: true, opacity: 0.55,
      sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending
    })));
    shellPts.dispose();

    /* thin violet ring, tipped on its side */
    ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.005, 6, 140),
      new THREE.MeshBasicMaterial({
        color: violet, transparent: true, opacity: 0.5, depthWrite: false
      })
    );
    ring.rotation.set(Math.PI / 2.55, 0.2, 0);
    group.add(ring);

    /* dust field */
    var count = lowPower ? 420 : 900;
    var arr = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var r = 3.2 + Math.random() * 3.6;
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0x9fb4c9, size: 0.12, map: sprite, transparent: true, opacity: 0.55,
      sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    scene.add(dust);

    clock = new THREE.Clock();
    resize();
    canvas.classList.add('is-ready');
  }

  /* ---------- draw ---------- */
  function draw(t) {
    group.rotation.y = t * 0.1 + pointer.x * 0.42;
    group.rotation.x = Math.sin(t * 0.16) * 0.07 + pointer.y * 0.26;
    ring.rotation.z = t * 0.07;
    dust.rotation.y = -t * 0.018 + pointer.x * 0.1;
    dust.rotation.x = pointer.y * 0.05;
    camera.position.z = 7.2 - scrollY * 0.0012;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  function loop() {
    rafId = requestAnimationFrame(loop);
    var t = clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;
    draw(t);
  }

  function start() {
    if (running || mqReduce.matches || !renderer) return;
    running = true;
    if (clock) clock.start();
    loop();
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function resize() {
    if (!renderer) return;
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (mqReduce.matches) draw(0);
  }

  /* ---------- input ---------- */
  function onPointer(e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }

  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 140);
  }

  function onScroll() {
    scrollY = window.scrollY || window.pageYOffset || 0;
  }

  /* ---------- wire it up ---------- */
  function begin() {
    try {
      build();
    } catch (err) {
      root.classList.add('no-webgl');
      return;
    }

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!mqReduce.matches && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', onPointer, { passive: true });
    }

    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      stop();
    }, false);

    canvas.addEventListener('webglcontextrestored', function () {
      try {
        build();
        start();
      } catch (err) {
        root.classList.add('no-webgl');
      }
    }, false);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !document.hidden) start();
          else stop();
        });
      }, { threshold: 0.02 }).observe(canvas);
    } else {
      start();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    if (typeof mqReduce.addEventListener === 'function') {
      mqReduce.addEventListener('change', function () {
        if (mqReduce.matches) {
          stop();
          resize();
        } else {
          start();
        }
      });
    }

    start();
  }

  import(THREE_URL).then(function (mod) {
    THREE = mod;
    begin();
  }).catch(function () {
    /* offline, blocked CDN or no module support: keep the CSS hero */
    root.classList.add('no-webgl');
  });
})();
