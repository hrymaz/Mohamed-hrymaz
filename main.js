(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('#primary-nav');
  const menuButton = document.querySelector('.menu-toggle');
  const navLinks = [...document.querySelectorAll('.nav-link')];

  if (window.lucide?.createIcons) {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.7 } });
  }

  document.querySelector('#current-year').textContent = String(new Date().getFullYear());

  function closeMenu({ focus = false } = {}) {
    nav?.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    document.body.classList.remove('menu-open');
    if (focus) menuButton?.focus();
  }

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) closeMenu({ focus: true });
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const current = `#${entry.target.id}`;
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === current) link.classList.add('is-active');
        else link.classList.remove('is-active');
      });
    }
  }, { rootMargin: '-32% 0px -58% 0px', threshold: 0 });
  document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

  document.querySelectorAll('.skill-logo img').forEach((image) => {
    image.addEventListener('error', () => image.remove(), { once: true });
  });

  const copyButton = document.querySelector('[data-copy-email]');
  const feedback = document.querySelector('.copy-feedback');
  copyButton?.addEventListener('click', async () => {
    const email = copyButton.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = 'Copied';
    } catch {
      window.location.href = `mailto:${email}`;
      feedback.textContent = 'Opening email';
    }
    window.setTimeout(() => { feedback.textContent = ''; }, 1800);
  });

  function addMotion() {
    if (reduceMotion.matches || !window.gsap || !window.ScrollTrigger) return;

    window.gsap.registerPlugin(window.ScrollTrigger);
    document.documentElement.classList.add('has-motion');
    window.gsap.fromTo('.hero-copy > *',
      { autoAlpha: 0, y: 16 },
      { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.12 }
    );
    window.gsap.fromTo('.hero-art',
      { autoAlpha: 0, scale: 0.93 },
      { autoAlpha: 1, scale: 1, duration: 1.5, ease: 'power3.out', delay: 0.2 }
    );
    document.querySelectorAll('[data-reveal]').forEach((element) => {
      window.gsap.fromTo(element,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true }
        }
      );
    });
  }

  // GSAP may be blocked by network policy; reveal state is enabled only after GSAP loads.
  if (window.gsap && window.ScrollTrigger) {
    addMotion();
  } else {
    document.documentElement.classList.remove('has-motion');
    window.addEventListener('load', () => {
      if (window.gsap && window.ScrollTrigger) addMotion();
    }, { once: true });
  }

  const canvas = document.querySelector('#hero-canvas');
  const art = document.querySelector('.hero-art');
  const canvasHost = canvas?.parentElement;
  const canUseThree = window.THREE && canvas && canvasHost && !reduceMotion.matches;

  if (canUseThree) {
    let renderer;
    let animationFrame = 0;
    let destroyed = false;
    const scene = new window.THREE.Scene();
    const camera = new window.THREE.PerspectiveCamera(33, 1, 0.1, 100);
    camera.position.z = 9.8;

    try {
      renderer = new window.THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = window.THREE.SRGBColorSpace;
    } catch (error) {
      // A vector fallback remains visible when WebGL is unavailable.
      console.info('3D canvas unavailable; showing the illustrated fallback.', error?.message || '');
    }

    if (renderer) {
      const group = new window.THREE.Group();
      scene.add(group);

      const planetGeometry = new window.THREE.IcosahedronGeometry(1.75, 5);
      const position = planetGeometry.attributes.position;
      for (let i = 0; i < position.count; i += 1) {
        const x = position.getX(i);
        const y = position.getY(i);
        const z = position.getZ(i);
        const wave = Math.sin(x * 3.6 + y * 1.4) * Math.cos(y * 3.4 - z * 2.1);
        const detail = Math.sin(z * 7.2 + x * 3.2) * Math.cos(x * 6.1 - y * 2.7);
        const displacement = 1 + wave * 0.023 + detail * 0.009;
        position.setXYZ(i, x * displacement, y * displacement, z * displacement);
      }
      planetGeometry.computeVertexNormals();
      const planetMaterial = new window.THREE.MeshStandardMaterial({
        color: 0x5d7770,
        roughness: 0.76,
        metalness: 0.13,
        flatShading: true
      });
      const planet = new window.THREE.Mesh(planetGeometry, planetMaterial);
      group.add(planet);

      const haloGeometry = new window.THREE.SphereGeometry(1.79, 64, 48);
      const haloMaterial = new window.THREE.MeshBasicMaterial({ color: 0xa7c9c0, transparent: true, opacity: 0.06, side: window.THREE.BackSide });
      group.add(new window.THREE.Mesh(haloGeometry, haloMaterial));

      const wire = new window.THREE.Mesh(
        new window.THREE.IcosahedronGeometry(1.765, 2),
        new window.THREE.MeshBasicMaterial({ color: 0xa4c7bc, transparent: true, opacity: 0.08, wireframe: true })
      );
      group.add(wire);

      scene.add(new window.THREE.AmbientLight(0x9baaa4, 1.25));
      const keyLight = new window.THREE.DirectionalLight(0xe3eee8, 3.4);
      keyLight.position.set(-3.5, 4.5, 5.5);
      scene.add(keyLight);
      const fillLight = new window.THREE.PointLight(0x70a695, 14, 12);
      fillLight.position.set(3.5, -1.6, 3);
      scene.add(fillLight);
      const rimLight = new window.THREE.PointLight(0x526a87, 9, 12);
      rimLight.position.set(0.5, 2, -4);
      scene.add(rimLight);

      function orbit(color, radius, tube, tilt, start, speed) {
        const points = [];
        const curve = new window.THREE.EllipseCurve(0, 0, radius, radius * 0.355, 0, Math.PI * 2, false, 0);
        const samples = curve.getPoints(240);
        const path = new window.THREE.CatmullRomCurve3(samples.map((point) => new window.THREE.Vector3(point.x, point.y, 0)), true);
        const line = new window.THREE.Mesh(
          new window.THREE.TubeGeometry(path, 220, tube, 5, false),
          new window.THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3 })
        );
        line.rotation.x = tilt;
        line.rotation.y = start;
        line.userData.speed = speed;
        group.add(line);
        points.push(line);
        return points[0];
      }
      const orbitA = orbit(0xa9d3c5, 2.62, 0.006, 0.8, 0.24, 0.035);
      const orbitB = orbit(0xe3dfd0, 2.47, 0.005, -0.96, 1.25, -0.025);
      const orbitC = orbit(0x829b94, 2.9, 0.003, 1.24, -0.6, 0.018);

      const stars = new window.THREE.BufferGeometry();
      const starCount = 120;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i += 1) {
        const radius = 3.1 + Math.random() * 2.7;
        const angle = Math.random() * Math.PI * 2;
        const height = (Math.random() - 0.5) * 7;
        starPositions[i * 3] = Math.cos(angle) * radius;
        starPositions[i * 3 + 1] = height;
        starPositions[i * 3 + 2] = Math.sin(angle) * radius * 0.68;
      }
      stars.setAttribute('position', new window.THREE.BufferAttribute(starPositions, 3));
      const starField = new window.THREE.Points(stars, new window.THREE.PointsMaterial({ color: 0xc9ddd5, size: 0.018, transparent: true, opacity: 0.55, sizeAttenuation: true }));
      scene.add(starField);

      const pointer = { x: 0, y: 0 };
      function onPointerMove(event) {
        const rect = canvasHost.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      }
      function resize() {
        const box = canvasHost.getBoundingClientRect();
        if (!box.width || !box.height) return;
        camera.aspect = box.width / box.height;
        camera.position.z = box.width < 540 ? 10.3 : 9.8;
        camera.updateProjectionMatrix();
        renderer.setSize(box.width, box.height, false);
      }
      canvasHost.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      resize();

      const visibilityObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !reduceMotion.matches && !animationFrame) draw();
        else if (!entry.isIntersecting && animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
      }, { threshold: 0.01 });
      visibilityObserver.observe(canvasHost);

      let elapsed = 0;
      function draw() {
        if (destroyed || reduceMotion.matches) return;
        animationFrame = requestAnimationFrame(draw);
        elapsed += 0.006;
        planet.rotation.y += 0.0016;
        planet.rotation.x += 0.0004;
        wire.rotation.y -= 0.0007;
        group.rotation.y += (pointer.x * 0.07 - group.rotation.y) * 0.025;
        group.rotation.x += (-pointer.y * 0.055 - group.rotation.x) * 0.025;
        orbitA.rotation.z += orbitA.userData.speed * 0.025;
        orbitB.rotation.z += orbitB.userData.speed * 0.025;
        orbitC.rotation.z += orbitC.userData.speed * 0.025;
        starField.rotation.y = elapsed * 0.015;
        renderer.render(scene, camera);
        canvas.classList.add('is-ready');
        art?.classList.add('is-ready');
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden && animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        } else if (!document.hidden && art?.getBoundingClientRect().bottom > 0 && !animationFrame && !reduceMotion.matches) {
          draw();
        }
      });

      reduceMotion.addEventListener?.('change', (event) => {
        if (event.matches && animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        } else if (!event.matches && !animationFrame) draw();
      });

      window.addEventListener('pagehide', () => {
        destroyed = true;
        cancelAnimationFrame(animationFrame);
        visibilityObserver.disconnect();
        canvasHost.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', resize);
        planetGeometry.dispose();
        planetMaterial.dispose();
        renderer.dispose();
      }, { once: true });
    }
  }
})();
