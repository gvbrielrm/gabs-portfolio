// Footer year, so you never have to update it manually.
document.getElementById('year').textContent = new Date().getFullYear();

// Respect the visitor's motion preference before running any animation below.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Mobile nav toggle ----
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  // Close the menu after picking a link
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ---- Scroll reveal: fade+rise each section into place, once ----
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion) {
  revealEls.forEach(el => el.classList.add('in-view'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => observer.observe(el));
}

// ---- Floating dashboard card: types out a few simulated log lines ----
// EDIT: change these lines to whatever you want the card to "say"
const logLines = [
  { text: '[OK] baseline established', cls: 'ok' },
  { text: '[WARN] login flagged for review', cls: 'warn' },
  { text: '[OK] alert triaged', cls: 'ok' },
];

const terminalEl = document.getElementById('terminal-lines');

function typeLine(lineIndex) {
  if (!terminalEl) return;
  if (lineIndex >= logLines.length) {
    setTimeout(() => {
      terminalEl.innerHTML = '';
      typeLine(0);
    }, 2200);
    return;
  }
  const { text, cls } = logLines[lineIndex];
  const div = document.createElement('div');
  terminalEl.appendChild(div);

  let i = 0;
  const speed = reduceMotion ? 0 : 22;

  function typeChar() {
    if (i <= text.length) {
      const shown = text.slice(0, i);
      div.innerHTML = `<span class="${cls}">${shown}</span>`;
      i++;
      if (speed > 0) setTimeout(typeChar, speed);
    } else {
      setTimeout(() => typeLine(lineIndex + 1), reduceMotion ? 0 : 500);
    }
  }
  typeChar();
}
typeLine(0);

// ---- Faint animated network backdrop ----
const canvas = document.getElementById('net');
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext('2d');
  let nodes = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.floor((w * h) / 24000);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    });
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.strokeStyle = `rgba(53, 224, 138, ${0.12 * (1 - dist / 140)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(53, 224, 138, 0.5)';
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener('resize', resize);
  step();
}
