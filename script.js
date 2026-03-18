/* ══════════════════════════════════════════
   Abu Yasir Zahid — Portfolio JavaScript
   script.js
   ══════════════════════════════════════════ */

/* ──────────────────────────────────────────
   1. ANIMATED BACKGROUND CANVAS
   ────────────────────────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  const isMobile = window.innerWidth < 768;
  const PARTICLE_COUNT = isMobile ? 40 : 90;
  const LINE_DIST = isMobile ? 100 : 160;
  let W, H, particles = [];

  /* Resize canvas to fill viewport */
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  /* Particle constructor */
  function Particle() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.35;
    this.vy = (Math.random() - 0.5) * 0.35;
    this.r = Math.random() * 1.5 + 0.5;
    this.alpha = Math.random() * 0.4 + 0.1;
  }

  /* Update particle position with wrapping */
  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0) this.x = W;
    if (this.x > W) this.x = 0;
    if (this.y < 0) this.y = H;
    if (this.y > H) this.y = 0;
  };

  /* Initialise particles */
  function init() {
    resize();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }
  }

  /* Drifting gradient mesh anchor points */
  const meshPts = [
    { x: 0.1, y: 0.1, r: 'rgba(0,200,255,0.06)' },
    { x: 0.9, y: 0.3, r: 'rgba(0,255,148,0.05)' },
    { x: 0.5, y: 0.7, r: 'rgba(0,200,255,0.04)' },
    { x: 0.2, y: 0.9, r: 'rgba(255,107,53,0.03)' },
  ];
  let meshT = 0;

  /* Main draw loop */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* --- Soft drifting mesh gradients --- */
    meshT += 0.003;
    meshPts.forEach((p, i) => {
      const px = (p.x + Math.sin(meshT + i) * 0.08) * W;
      const py = (p.y + Math.cos(meshT + i * 1.3) * 0.08) * H;
      const grd = ctx.createRadialGradient(px, py, 0, px, py, W * 0.45);
      grd.addColorStop(0, p.r);
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    });

    /* --- Faint grid lines --- */
    ctx.strokeStyle = 'rgba(0,200,255,0.025)';
    ctx.lineWidth = 0.5;
    const gStep = isMobile ? 80 : 120;
    for (let x = 0; x < W; x += gStep) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += gStep) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    /* --- Particles update + draw --- */
    particles.forEach(p => p.update());

    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];

      /* Draw connection lines between close particles */
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINE_DIST) {
          const op = (1 - d / LINE_DIST) * 0.08;
          ctx.strokeStyle = `rgba(0,200,255,${op})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      /* Draw particle dot */
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,200,255,${a.alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  /* Respect prefers-reduced-motion */
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!mq.matches) {
    init();
    draw();
    window.addEventListener('resize', resize);
  }
})();


/* ──────────────────────────────────────────
   2. SPLASH SCREEN
   ────────────────────────────────────────── */
(function () {
  const bar = document.getElementById('splash-bar');
  const label = document.getElementById('splash-label');
  const splash = document.getElementById('splash');

  const labels = [
    'Initializing...',
    'Loading Assets...',
    'Building Interface...',
    'Ready.'
  ];

  let progress = 0;
  let labelIndex = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18 + 8;
    if (progress > 100) progress = 100;

    bar.style.width = progress + '%';

    /* Update status label at milestones */
    const nextIndex = Math.floor((progress / 100) * labels.length);
    if (nextIndex > labelIndex && nextIndex < labels.length) {
      labelIndex = nextIndex;
      label.textContent = labels[labelIndex];
    }

    if (progress >= 100) {
      clearInterval(interval);
      label.textContent = 'Ready.';

      setTimeout(() => {
        splash.classList.add('hide');
        setTimeout(() => { splash.style.display = 'none'; }, 700);
      }, 300);
    }
  }, 80);
})();


/* ──────────────────────────────────────────
   3. SCROLL EFFECTS
   ────────────────────────────────────────── */

/* Scroll progress bar + sticky nav */
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const scrollHeight = document.body.scrollHeight - window.innerHeight;

  /* Update top progress bar */
  document.getElementById('scroll-progress').style.width =
    (scrollTop / scrollHeight * 100) + '%';

  /* Add frosted glass style to nav once scrolled */
  document.getElementById('navbar').classList.toggle('scrolled', scrollTop > 60);
});

/* Scroll-reveal: elements animate in when entering viewport */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // fire once only
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));


/* ──────────────────────────────────────────
   4. EXPERIENCE ACCORDION
   ────────────────────────────────────────── */

/**
 * Toggle an experience card open / closed.
 * Called via onclick on .exp-card elements in the HTML.
 * @param {HTMLElement} card - The clicked .exp-card element
 */
function toggleExp(card) {
  const body = card.querySelector('.exp-body');
  const toggle = card.querySelector('.exp-toggle');
  const isOpen = body.classList.contains('open');

  body.classList.toggle('open');
  toggle.textContent = isOpen ? '▼ View Details' : '▲ Collapse';
}


/* ──────────────────────────────────────────
   5. MOBILE NAVIGATION
   ────────────────────────────────────────── */

/** Open / close the full-screen mobile menu */
function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
}

/** Close the mobile menu (called when a link is tapped) */
function closeMenu() {
  document.getElementById('mobile-menu').classList.remove('open');
}
