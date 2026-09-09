/* Mobile disclosure; the complete navigation remains visible without JavaScript. */
(() => {
  'use strict';
  const navigation = document.querySelector('.main-navigation');
  const toggle = navigation?.querySelector('.menu-toggle');
  if (!toggle) return;
  const mobile = window.matchMedia('(max-width: 600px)');
  const setOpen = open => {
    navigation.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.hidden = false;
  navigation.classList.add('is-enhanced');
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  navigation.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  navigation.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target)) setOpen(false);
  });
  mobile.addEventListener('change', () => {
    if (mobile.matches && navigation.contains(document.activeElement)) toggle.focus();
    setOpen(false);
  });
})();

/* Preview validation never sends data; WordPress uses the native POST form. */
(() => {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const feedback = form.querySelector('[data-contact-feedback]');
  if (feedback.dataset.hasFeedback === 'true') feedback.focus();
  if (form.dataset.contactPreview !== 'true') return;
  const button = form.querySelector('.contact-submit');
  button.disabled = false;
  const preview = event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    feedback.hidden = false;
    feedback.textContent = 'Les champs sont valides. Ceci est un aperçu : aucun message n’a été envoyé.';
    feedback.focus();
  };
  button.addEventListener('click', preview);
  form.addEventListener('submit', preview);
})();

/* Gold dust and highlights share the exact curve used by the metal and paper. */
(() => {
  'use strict';
  document.querySelectorAll('.gold-dust').forEach(initGoldDust);

  function initGoldDust(canvas) {
    const context = canvas.getContext('2d');
    if (!context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const glints = canvas.parentElement.querySelectorAll('[data-curve-position]');
    const dustDirection = canvas.dataset.dustSide === 'below' ? 1 : -1;
    let frame = 0, width = 0, height = 0, visible = true, lastPaint = -Infinity;
    let particles = [], seed = 7321;
    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const cubic = (t, a, b, c, d) => (1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t*t*c + t**3*d;

    function curvePoint(position) {
      const first = position < .65;
      const t = first ? position / .65 : (position - .65) / .35;
      return first
        ? { x: cubic(t, -30, 340, 580, 917), y: cubic(t, 244, 54, 186, 101) }
        : { x: cubic(t, 917, 1158, 1290, 1470), y: cubic(t, 101, 41, 2, -8) };
    }

    // Match bright points to the reflection gradient's horizontal positions.
    glints.forEach(glint => {
      const targetX = Number(glint.dataset.curvePosition) * 1440;
      let low = 0, high = 1;
      for (let step = 0; step < 18; step++) {
        const middle = (low + high) / 2;
        if (curvePoint(middle).x < targetX) low = middle;
        else high = middle;
      }
      const point = curvePoint((low + high) / 2);
      glint.style.left = `${point.x / 1440 * 100}%`;
      glint.style.top = `${(point.y - 8) / 250 * 100}%`;
    });

    // Cache a light sprite once instead of creating gradients every frame.
    const glowSprite = document.createElement('canvas');
    glowSprite.width = glowSprite.height = 48;
    const glowContext = glowSprite.getContext('2d');
    if (!glowContext) return;
    const glow = glowContext.createRadialGradient(24, 24, 0, 24, 24, 24);
    glow.addColorStop(0, '#fff9d5');
    glow.addColorStop(.07, '#ffe9a4');
    glow.addColorStop(.2, 'rgba(255,185,57,.7)');
    glow.addColorStop(.5, 'rgba(234,134,14,.15)');
    glow.addColorStop(1, 'rgba(225,111,8,0)');
    glowContext.fillStyle = glow;
    glowContext.fillRect(0, 0, 48, 48);

    function paint(time = 0) {
      const animate = !reducedMotion.matches && visible && !document.hidden;
      if (time - lastPaint >= 1000 / 30 || !animate) {
        lastPaint = time;
        context.clearRect(0, 0, width, height);
        for (const particle of particles) {
          const twinkle = reducedMotion.matches ? .6 : (1 + Math.sin(time * particle.speed + particle.phase)) / 2;
          const y = particle.y + (reducedMotion.matches ? 0 : Math.sin(time * .00025 + particle.phase) * 2);
          context.globalAlpha = particle.alpha * (.45 + .55 * twinkle);
          if (particle.soft) {
            const size = particle.radius * 13;
            context.drawImage(glowSprite, particle.x - size / 2, y - size / 2, size, size);
          } else {
            context.fillStyle = particle.color;
            context.fillRect(particle.x, y, particle.radius, particle.radius);
          }
        }
        context.globalAlpha = 1;
      }
      if (animate) frame = requestAnimationFrame(paint);
    }

    function restart() {
      cancelAnimationFrame(frame);
      lastPaint = -Infinity;
      paint(performance.now());
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const curveOffset = canvas.parentElement.getBoundingClientRect().top - rect.top;
      const curveHeight = parseFloat(getComputedStyle(canvas.parentElement).getPropertyValue('--curve-height')) || 250;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      seed = 7321;
      const scale = width < 600 ? .62 : .9;
      const count = Math.round(Math.min(width, 1600) * .8);
      particles = Array.from({ length: count }, () => {
        const point = curvePoint(random());
        const distance = Math.pow(random(), 1.8) * 125 * scale;
        const soft = random() > .8;
        return {
          x: point.x / 1440 * width,
          y: curveOffset + point.y / 250 * curveHeight + dustDirection * (distance + 10 * scale),
          radius: (.45 + random() * (soft ? 1.3 : 1.15)) * scale,
          alpha: .3 + random() * .65,
          speed: .0005 + random() * .0007,
          phase: random() * Math.PI * 2,
          color: ['#fff0b3', '#e9a332', '#f5c867', '#d98a20'][Math.floor(random() * 4)],
          soft,
        };
      });
      restart();
    }

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      restart();
    }).observe(canvas);
    document.addEventListener('visibilitychange', restart);
    reducedMotion.addEventListener('change', restart);
  }
})();
