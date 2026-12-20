(() => {
  const params = new URLSearchParams(location.search);
  const isScreenshot = params.get('screenshot') === '1';
  const forceRM = params.get('reducedMotion') === '1' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = !forceRM && window.matchMedia('(pointer: fine)').matches;

  const loader = document.getElementById('stage-loader');
  const topNav = document.getElementById('top-nav');
  const navBrand = document.getElementById('nav-brand');

  const scenes = [
    document.getElementById('scene-1'),
    document.getElementById('scene-2'),
    document.getElementById('scene-3'),
    document.getElementById('scene-4'),
    document.getElementById('scene-5'),
  ];

  const els = {
    s1Scene: document.getElementById('s1-scene'),
    s1Mid: document.getElementById('s1-mid'),
    s1Near: document.getElementById('s1-near'),
    coverWrap: document.getElementById('cover-title-wrap'),
    s2Scene: document.getElementById('s2-scene'),
    s2Near: document.getElementById('s2-near'),
    beat2: document.getElementById('beat-2'),
    s3Scene: document.getElementById('s3-scene'),
    s3Near: document.getElementById('s3-near'),
    beat3: document.getElementById('beat-3'),
    wipeWrap: document.getElementById('wipe-s2-s3'),
    wipePillar: document.getElementById('wipe-pillar'),
    s4Scene: document.getElementById('s4-scene'),
    s4Mid: document.getElementById('s4-mid'),
    beat4: document.getElementById('beat-4'),
    s5Scene: document.getElementById('s5-scene'),
    s5Near: document.getElementById('s5-near'),
    beat5: document.getElementById('beat-5'),
  };

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);

  function setVisible(el, on, zIndex) {
    el.classList.toggle('active', on);
    if (zIndex !== undefined) el.style.zIndex = on ? String(zIndex) : '';
    if (!on) {
      el.style.clipPath = '';
      el.style.opacity = '';
    }
  }

  function render(p) {
    // Top bar hidden at p = 0, revealed smoothly after scrolling begins
    const navOn = p >= 0.04;
    topNav.classList.toggle('visible', navOn);
    if (navOn) topNav.removeAttribute('inert');
    else topNav.setAttribute('inert', '');

    const px = finePointer ? pointerX : 0;
    const py = finePointer ? pointerY : 0;

    // Scene boundaries:
    // S1: 0.00 .. 0.22 (crosses into S2 between 0.14 and 0.22)
    // S2: 0.14 .. 0.44 (wipe S2->S3 between 0.36 and 0.44)
    // S3: 0.36 .. 0.66 (crosses into S4 between 0.58 and 0.66)
    // S4: 0.58 .. 0.86 (crosses into S5 between 0.80 and 0.86)
    // S5: 0.80 .. 1.00

    const s1Active = p < 0.22;
    const s2Active = p >= 0.14 && p < 0.44;
    const wipeActive = p >= 0.36 && p <= 0.44;
    const s3Active = p >= 0.36 && p < 0.66;
    const s4Active = p >= 0.58 && p < 0.86;
    const s5Active = p >= 0.80;

    // Scene 1: Cover
    setVisible(scenes[0], s1Active, 5);
    if (s1Active) {
      const t = seg(p, 0.00, 0.22);
      const tOut = ease(seg(p, 0.12, 0.22));
      els.s1Scene.style.transform = `translate3d(${px * -8}px, ${py * -5 - t * 22}px, 0) scale(${1 + t * 0.08})`;
      els.s1Mid.style.transform = `translate3d(${-t * 45 + px * 12}px, ${t * 36 + py * 8}px, 0) scale(${1 + t * 0.12})`;
      els.s1Near.style.transform = `translate3d(${t * 110 + px * 24}px, ${t * 70 + py * 14}px, 0) scale(${1 + t * 0.24})`;
      els.coverWrap.style.transform = `translate3d(${px * 4}px, ${-t * 90}px, 0)`;
      els.coverWrap.style.opacity = String(1 - ease(seg(p, 0.04, 0.14)));
      scenes[0].style.opacity = String(1 - tOut);
    }

    // Scene 2: Black box
    setVisible(scenes[1], s2Active, p < 0.22 ? 4 : 10);
    if (s2Active) {
      const tIn = ease(seg(p, 0.14, 0.22));
      const t = seg(p, 0.20, 0.42);
      scenes[1].style.opacity = p < 0.22 ? String(tIn) : '1';
      els.s2Scene.style.transform = `translate3d(${-t * 28 + px * -8}px, ${py * -5}px, 0) scale(${1.02 + t * 0.05})`;
      els.s2Near.style.transform = `translate3d(${t * 75 + px * 22}px, ${t * 40 + py * 14}px, 0) scale(${1 + t * 0.14})`;
      const b2In = ease(seg(p, 0.20, 0.26));
      const b2Out = 1 - ease(seg(p, 0.34, 0.38));
      els.beat2.style.opacity = String(Math.min(b2In, b2Out));
      els.beat2.style.transform = `translate3d(0, ${(1 - b2In) * 18}px, 0)`;
    }

    // Wipe Pillar S2 -> S3 (0.36 .. 0.44): sweeps right-to-left across frame
    els.wipeWrap.classList.toggle('active', wipeActive);
    if (wipeActive) {
      const w = seg(p, 0.36, 0.44);
      // Pillar center is at 50% of frame; moves from +72% to -72%
      const shiftPct = (0.5 - w) * 144;
      els.wipePillar.style.transform = `translate3d(${shiftPct}%, 0, 0)`;
      // Reveal Scene 3 strictly behind the opaque spine of the pillar
      const revealLeft = clamp01(1 - w) * 100;
      scenes[2].style.clipPath = `inset(0 0 0 ${revealLeft.toFixed(2)}%)`;
    } else if (s3Active) {
      scenes[2].style.clipPath = '';
    }

    // Scene 3: Knowledge Graph
    setVisible(scenes[2], s3Active, 12);
    if (s3Active) {
      const t = seg(p, 0.38, 0.64);
      const tOut = ease(seg(p, 0.58, 0.66));
      scenes[2].style.opacity = String(1 - tOut);
      els.s3Scene.style.transform = `translate3d(${t * 24 + px * -8}px, ${py * -5}px, 0) scale(${1.02 + t * 0.06})`;
      els.s3Near.style.transform = `translate3d(${-t * 85 + px * 22}px, ${t * 45 + py * 14}px, 0) scale(${1 + t * 0.14})`;
      const b3In = ease(seg(p, 0.43, 0.48));
      const b3Out = 1 - ease(seg(p, 0.56, 0.60));
      els.beat3.style.opacity = String(Math.min(b3In, b3Out));
      els.beat3.style.transform = `translate3d(0, ${(1 - b3In) * 18}px, 0)`;
    }

    // Scene 4: Two-Tier AI Brain
    setVisible(scenes[3], s4Active, 14);
    if (s4Active) {
      const tIn = ease(seg(p, 0.58, 0.66));
      const tOut = ease(seg(p, 0.80, 0.86));
      const t = seg(p, 0.62, 0.84);
      scenes[3].style.opacity = String(Math.min(tIn, 1 - tOut));
      els.s4Scene.style.transform = `translate3d(${-t * 24 + px * -8}px, ${py * -5}px, 0) scale(${1.02 + t * 0.06})`;
      els.s4Mid.style.transform = `translate3d(${t * 65 + px * 16}px, ${t * 32 + py * 10}px, 0) scale(${1 + t * 0.12})`;
      const b4In = ease(seg(p, 0.65, 0.70));
      const b4Out = 1 - ease(seg(p, 0.78, 0.82));
      els.beat4.style.opacity = String(Math.min(b4In, b4Out));
      els.beat4.style.transform = `translate3d(0, ${(1 - b4In) * 18}px, 0)`;
    }

    // Scene 5: Finale
    setVisible(scenes[4], s5Active, 16);
    if (s5Active) {
      const tIn = ease(seg(p, 0.80, 0.86));
      const t = seg(p, 0.82, 1.00);
      scenes[4].style.opacity = String(tIn);
      els.s5Scene.style.transform = `translate3d(${px * -8}px, ${py * -5 - t * 14}px, 0) scale(${1.02 + t * 0.05})`;
      els.s5Near.style.transform = `translate3d(${t * 50 + px * 20}px, ${t * 28 + py * 12}px, 0) scale(${1 + t * 0.1})`;
      const b5In = ease(seg(p, 0.85, 0.90));
      els.beat5.style.opacity = String(b5In);
      els.beat5.style.transform = `translate3d(0, ${(1 - b5In) * 16}px, 0)`;
      els.beat5.classList.toggle('interactive', b5In > 0.6);
    } else {
      els.beat5.classList.remove('interactive');
    }
  }

  function currentP() {
    const pParam = params.get('p');
    if (pParam !== null) return clamp01(parseFloat(pParam) || 0);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp01(window.scrollY / maxScroll);
  }

  let rafPending = false;
  function scheduleRender() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      pointerX += (targetX - pointerX) * 0.14;
      pointerY += (targetY - pointerY) * 0.14;
      render(currentP());
      if (finePointer && (Math.abs(targetX - pointerX) > 0.002 || Math.abs(targetY - pointerY) > 0.002)) {
        scheduleRender();
      }
    });
  }

  window.addEventListener('scroll', scheduleRender, { passive: true });
  window.addEventListener('resize', scheduleRender, { passive: true });

  if (finePointer) {
    window.addEventListener('pointermove', (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      scheduleRender();
    }, { passive: true });
  }

  navBrand.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: forceRM ? 'auto' : 'smooth' });
  });

  // Dialogs
  document.querySelectorAll('[data-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.dialog);
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
  });

  document.querySelectorAll('dialog [data-close]').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('dialog')?.close());
  });

  document.querySelectorAll('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // Boot & QA hooks
  function collectQATextBoxes() {
    const boxes = [];
    const candidates = [
      { sel: '#cover-title', label: 'cover-title' },
      { sel: '#cover-sub', label: 'cover-sub' },
      { sel: '#beat-2 h2', label: 'beat2-h2' },
      { sel: '#beat-2 p', label: 'beat2-p' },
      { sel: '#beat-3 h2', label: 'beat3-h2' },
      { sel: '#beat-3 p', label: 'beat3-p' },
      { sel: '#beat-4 h2', label: 'beat4-h2' },
      { sel: '#beat-4 p', label: 'beat4-p' },
      { sel: '#beat-5 h2', label: 'beat5-h2' },
      { sel: '#beat-5 p', label: 'beat5-p' },
      { sel: '#nav-brand', label: 'nav-brand' },
    ];
    candidates.forEach(({ sel, label }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const st = getComputedStyle(el);
      if (parseFloat(st.opacity) < 0.2 || st.visibility === 'hidden') return;
      const parentBeat = el.closest('.beat, .cover-title-wrap, #top-nav, .scene');
      if (parentBeat) {
        const pst = getComputedStyle(parentBeat);
        if (parseFloat(pst.opacity) < 0.2 || pst.visibility === 'hidden') return;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      boxes.push({
        label,
        color: st.color,
        fontSize: parseFloat(st.fontSize),
        fontWeight: parseInt(st.fontWeight, 10) || 400,
        x0: Math.round(r.left),
        y0: Math.round(r.top),
        x1: Math.round(r.right),
        y1: Math.round(r.bottom),
      });
    });
    window.__QA_TEXT_BOXES__ = boxes;
  }

  function finishBoot() {
    render(currentP());
    if (isScreenshot) {
      loader.style.display = 'none';
      document.fonts.ready.then(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            collectQATextBoxes();
            document.body.id = 'screenshot-ready';
          });
        });
      });
    } else {
      loader.classList.add('done');
      // Warm-decode remaining 4K textures asynchronously after Beat 0 boots
      document.querySelectorAll('img.layer').forEach((img) => {
        if (!img.complete) img.decode?.().catch(() => {});
      });
    }
  }

  const beat0Imgs = [els.s1Scene, els.s1Mid, els.s1Near];
  let settled = 0;
  const onSettle = () => {
    if (++settled >= beat0Imgs.length) finishBoot();
  };
  beat0Imgs.forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      onSettle();
    } else {
      img.addEventListener('load', onSettle, { once: true });
      img.addEventListener('error', onSettle, { once: true });
    }
  });
  setTimeout(finishBoot, 2500);
})();
