document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Wrap each character of <h1> in a span with --i CSS variable for wave animation
  const h1 = document.querySelector('h1');
  if (h1 && !h1.querySelector('span')) {
    const text = h1.textContent;
    h1.textContent = '';
    [...text].forEach((char, i) => {
      const span = document.createElement('span');
      span.style.setProperty('--i', i);
      span.textContent = char === ' ' ? '\u00A0' : char;
      h1.appendChild(span);
    });
  }

  // Theme toggle: flips data-theme on <html>, persists choice
  const toggle = document.querySelector('.theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const syncThemeColor = () => {
    const light =
      document.documentElement.getAttribute('data-theme') === 'light';
    themeMeta.setAttribute('content', light ? '#faf8f4' : '#121212');
  };
  syncThemeColor();
  let isThemeTransitioning = false;
  toggle.addEventListener('click', () => {
    if (isThemeTransitioning) return;

    const root = document.documentElement;
    const applyTheme = () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      syncThemeColor();
      morphTarget = next === 'light' ? 0 : 1;
    };

    if (typeof document.startViewTransition !== 'function' || reduceMotion) {
      applyTheme();
      return;
    }

    isThemeTransitioning = true;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const { top, left, width, height } = toggle.getBoundingClientRect();
    const cx = left + width / 2;
    const cy = top + height / 2;

    const maxRadius = Math.hypot(
      Math.max(cx, viewportWidth - cx),
      Math.max(cy, viewportHeight - cy)
    );

    const toX = (x) => `${(x / viewportWidth) * 100}%`;
    const toY = (y) => `${(y / viewportHeight) * 100}%`;
    const point = (x, y) => `${toX(x)} ${toY(y)}`;
    const toRadius = (r) =>
      `${(r / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;

    const clipPath = [
      `circle(0% at ${point(cx, cy)})`,
      `circle(${toRadius(maxRadius)} at ${point(cx, cy)})`,
    ];

    root.dataset.themeVt = 'active';
    root.style.setProperty('--theme-vt-duration', '400ms');
    root.style.setProperty('--theme-vt-clip-from', clipPath[0]);
    root.classList.add('theme-snap');

    const cleanup = () => {
      delete root.dataset.themeVt;
      root.style.removeProperty('--theme-vt-duration');
      root.style.removeProperty('--theme-vt-clip-from');
      root.classList.remove('theme-snap');
      setTimeout(() => {
        isThemeTransitioning = false;
      }, 50);
    };

    try {
      const transition = document.startViewTransition(() => {
        applyTheme();
      });

      if (transition?.ready) {
        transition.ready
          .then(() => {
            document.documentElement.animate(
              { clipPath },
              {
                duration: 400,
                easing: 'ease-in-out',
                fill: 'forwards',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {});
      }

      if (transition?.finished) {
        transition.finished.finally(cleanup).catch(cleanup);
      } else {
        cleanup();
      }
    } catch (err) {
      applyTheme();
      cleanup();
    }
  });

  // Footer signing-off wave scroll-draw observer
  const footer = document.querySelector('.footer');
  if (footer) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          footer.classList.add('drawn');
          observer.unobserve(footer);
        }
      });
    }, { threshold: 0.2 });
    observer.observe(footer);
  }

  // The toggle's squiggle: a wavy circle (dark) that morphs into a wavy line
  // (light). Both keep undulating; morph eases between the two shapes.
  const togglePath = toggle.querySelector('path');
  let morph =
    document.documentElement.getAttribute('data-theme') === 'light' ? 0 : 1;
  let morphTarget = morph;
  let phase = 0;

  function drawToggle() {
    phase += toggle.matches(':hover') ? 0.3 : 0.1;
    morph += (morphTarget - morph) * 0.09;
    if (reduceMotion) {
      phase = 0;
      morph = morphTarget;
    }

    const N = 64;
    let d = '';
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      // Wavy horizontal line
      const lx = 3 + u * 26;
      const ly = 16 + Math.sin(u * Math.PI * 4 + phase) * 2.2;
      // Wavy circle (6 full ripples so the loop closes seamlessly)
      const a = u * Math.PI * 2;
      const r = 10 + Math.sin(a * 6 + phase) * 1.6;
      const cx = 16 + Math.cos(a) * r;
      const cy = 16 + Math.sin(a) * r;
      // Ease the morph parameter for a fluid shape change
      const t = morph * morph * (3 - 2 * morph);
      const x = lx + (cx - lx) * t;
      const y = ly + (cy - ly) * t;
      d += (k === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2);
    }
    togglePath.setAttribute('d', d);
    requestAnimationFrame(drawToggle);
  }
  requestAnimationFrame(drawToggle);

  // Easter egg: typing "nerd" makes every squiggle swim for 2s
  let keyBuf = '';
  window.addEventListener('keydown', (e) => {
    if (e.key.length !== 1) return;
    keyBuf = (keyBuf + e.key.toLowerCase()).slice(-4);
    if (keyBuf === 'nerd') {
      document.body.classList.add('nerding');
      setTimeout(() => document.body.classList.remove('nerding'), 2000);
    }
  });

  // Footer greeting based on visitor's clock
  const greet = document.getElementById('greet');
  if (greet) {
    const h = new Date().getHours();
    const part =
      h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
    greet.textContent = ' · good ' + part;
  }

  // Tab title nudge
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden
      ? 'come back :('
      : 'Prathamesh Anvekar · Backend & AI Developer';
  });

  // Email: click copies the address and whispers "copied" instead of opening mail
  const emailLink = document.querySelector('.email-copy');
  if (emailLink && navigator.clipboard) {
    emailLink.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(emailLink.dataset.email).then(() => {
        emailLink.textContent = 'copied';
        setTimeout(() => { emailLink.textContent = 'Email'; }, 1200);
      }).catch(() => {
        window.location.href = emailLink.href;
      });
    });
  }


  // UI sound palette: small synthesized voices, one per element family, so the
  // site has an audible texture instead of a single repeated tick. All Web
  // Audio (no files, no libs): instant, low-latency, consistent. The context
  // resumes on the first real gesture (autoplay policy). Off on touch/reduced-motion.
  (function initSounds() {
    if (!matchMedia('(hover: hover)').matches || reduceMotion) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    let ctx, master;
    function getContext() {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.24;
        master.connect(ctx.destination);
      }
      return ctx;
    }

    function unlock() {
      const c = getContext();
      if (c && c.state === 'suspended') {
        c.resume().catch(() => {});
      }
    }

    ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'scroll'].forEach((ev) =>
      window.addEventListener(ev, unlock, { passive: true })
    );

    // One soft partial: sine/triangle with a pitch glide and fast decay
    function tone({ f = 600, to = f, dur = 0.09, gain = 0.5, type = 'sine', delay = 0 }) {
      const c = getContext();
      if (!c || c.state !== 'running') return;
      const t0 = c.currentTime + delay;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t0 + dur);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(master);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    }

    let last = 0;
    function triggerSound(fn, throttle = false) {
      return () => {
        const c = getContext();
        if (!c) return;
        if (throttle) {
          const now = performance.now();
          if (now - last < 60) return;
          last = now;
        }

        if (c.state === 'running') {
          fn();
        } else if (c.state === 'suspended') {
          c.resume().then(() => {
            if (c.state === 'running') fn();
          }).catch(() => {});
        }
      };
    }
    const hover = (fn) => triggerSound(fn, true);
    const action = (fn) => triggerSound(fn, false);
    const j = () => 0.97 + Math.random() * 0.06;

    // The palette: one watery/glassy family, all soft sines
    const droplet = hover(() => tone({ f: 480 * j(), to: 840, dur: 0.07, gain: 0.5 }));      // links: rising water-drop blip
    const deepDrop = hover(() => tone({ f: 350 * j(), to: 520, dur: 0.06, gain: 0.4 }));     // fold titles: lower, rounder sibling of the link drop
    const microTick = hover(() => tone({ f: 1500 * j(), dur: 0.04, gain: 0.07 }));           // footnotes: near-subliminal glint
    document.querySelectorAll('a').forEach((el) => el.addEventListener('pointerenter', droplet));
    document.querySelectorAll('.fold summary').forEach((el) => el.addEventListener('pointerenter', deepDrop));
    document.querySelectorAll('.note-ref:not(a)').forEach((el) => el.addEventListener('pointerenter', microTick));

    // Folds: a smooth liquid glide — up on open (with a tiny sparkle as it
    // settles), down on close. No noise, all tone.
    document.querySelectorAll('.fold').forEach((f) =>
      f.addEventListener('toggle', action(() => {
        if (f.open) {
          tone({ f: 340, to: 620, dur: 0.16, gain: 0.28 });
          tone({ f: 880, dur: 0.05, gain: 0.12, delay: 0.13 });
        } else {
          tone({ f: 620, to: 340, dur: 0.14, gain: 0.22 });
        }
      }))
    );

    // Theme toggle click: the old hover shimmer, promoted — a tiny two-note sparkle
    toggle.addEventListener('click', action(() => {
      tone({ f: 990 * j(), dur: 0.06, gain: 0.2 });
      tone({ f: 1480 * j(), dur: 0.08, gain: 0.14, delay: 0.045 });
    }));

    // Email copy: the glass ping, promoted to a confirmation
    const ec = document.querySelector('.email-copy');
    if (ec) ec.addEventListener('click', action(() => {
      tone({ f: 1250, to: 1180, dur: 0.14, gain: 0.3 });
    }));
  })();

  const noteRefs = document.querySelectorAll('.note-ref');

  // Create the floating tooltip element
  const tooltip = document.createElement('div');
  tooltip.className = 'footnote-tooltip';
  document.body.appendChild(tooltip);

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;

  // Animation values for spring-like entry/exit
  let targetOpacity = 0;
  let currentOpacity = 0;
  let targetScale = 0.8;
  let currentScale = 0.8;

  // Velocity values for dynamic stretching and skewing
  let vx = 0;
  let vy = 0;

  // On touch, the tooltip sits above the tap so the finger doesn't cover it
  let pointerIsTouch = false;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    pointerIsTouch = false;
  }, { passive: true });

  // Touch devices have no hover: tap a footnote to show it, tap away to hide
  if (matchMedia('(hover: none)').matches) {
    document.addEventListener('pointerdown', (e) => {
      const ref = e.target.closest('.note-ref');
      const noteText = ref && ref.getAttribute('data-note-text');
      if (noteText) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        currentX = mouseX;
        currentY = mouseY;
        pointerIsTouch = true;
        tooltip.innerHTML = noteText;
        targetOpacity = 1;
        targetScale = 1;
      } else {
        targetOpacity = 0;
        targetScale = 0.8;
      }
    });
  }

  // Event listeners for triggers
  noteRefs.forEach(ref => {
    ref.addEventListener('mouseenter', (e) => {
      const noteText = ref.getAttribute('data-note-text');
      if (!noteText) return;

      if (mouseX === 0 && mouseY === 0) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        currentX = mouseX;
        currentY = mouseY;
      }

      tooltip.innerHTML = noteText;
      targetOpacity = 1;
      targetScale = 1;
    });

    ref.addEventListener('mouseleave', () => {
      targetOpacity = 0;
      targetScale = 0.8;
    });
  });

  // Animation Loop running at screen refresh rate
  function update() {
    // Lerp positions (imitating the spring lag)
    const dx = mouseX - currentX;
    const dy = mouseY - currentY;

    // Calculate instantaneous velocity
    vx = dx * 0.15;
    vy = dy * 0.15;

    currentX += dx * 0.15;
    currentY += dy * 0.15;

    // Lerp opacity and entry scale
    currentOpacity += (targetOpacity - currentOpacity) * 0.15;
    currentScale += (targetScale - currentScale) * 0.15;

    // Hide DOM completely when invisible to avoid viewport overflow issues
    if (currentOpacity < 0.01) {
      tooltip.style.display = 'none';
    } else {
      tooltip.style.display = 'block';
    }

    if (currentOpacity >= 0.01) {
      // Map velocities to physical warp (clamped to stay subtle and cohesive)
      const vXClamped = Math.max(-20, Math.min(20, vx * 1.5));
      const vYClamped = Math.max(-20, Math.min(20, vy * 1.5));

      // Stretch along moving axis, squash along perpendicular axis
      const scaleX = 1 + (vXClamped / 150);
      const scaleY = 1 - (vYClamped / 150);

      // Skew matching direction vector
      const skewX = vXClamped * 0.25;
      const skewY = vYClamped * 0.25;

      // Apply offset (equivalent to ml-4 mt-4 in Tailwind: 16px right & down)
      const posX = currentX + 16;
      const posY = currentY + 16;

      // Handle screen borders to keep tooltip inside viewport bounds
      const tooltipRect = tooltip.getBoundingClientRect();
      let finalX = posX;
      let finalY = posY;

      if (pointerIsTouch) {
        // Center above the tap so the finger never covers the note
        finalX = currentX - tooltipRect.width / 2;
        finalY = currentY - tooltipRect.height - 18;
        finalX = Math.max(10, Math.min(finalX, window.innerWidth - tooltipRect.width - 10));
      } else {
        if (posX + tooltipRect.width > window.innerWidth - 10) {
          // Shift left if overflowing right side
          finalX = mouseX - tooltipRect.width - 16;
        }
        if (posY + tooltipRect.height > window.innerHeight - 10) {
          // Shift up if overflowing bottom
          finalY = mouseY - tooltipRect.height - 16;
        }
      }

      tooltip.style.left = `${finalX}px`;
      tooltip.style.top = `${finalY}px`;
      tooltip.style.opacity = currentOpacity;
      tooltip.style.transform = `scale(${currentScale * scaleX}, ${currentScale * scaleY}) skew(${skewX}deg, ${skewY}deg)`;
    }

    requestAnimationFrame(update);
  }

  // Start loop
  requestAnimationFrame(update);
});
