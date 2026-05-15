// ============================================
// CAREERSPHERE — ANIMATIONS JS
// frontend/js/animations.js
// ============================================

// ---- PARALLAX EFFECT ----
function initParallax() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const orb1 = document.querySelector('.orb-1');
    const orb2 = document.querySelector('.orb-2');
    const orb3 = document.querySelector('.orb-3');
    if (orb1) orb1.style.transform = `translateY(${scrollY * 0.15}px)`;
    if (orb2) orb2.style.transform = `translateY(${scrollY * 0.08}px)`;
    if (orb3) orb3.style.transform = `translateY(${scrollY * 0.12}px)`;
  }, { passive: true });
}

// ---- STAGGER CHILDREN ON ENTER ----
function initStaggerOnEnter() {
  const containers = document.querySelectorAll('.stagger-children');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll(':scope > *').forEach((child, i) => {
        child.style.animationDelay = `${i * 0.06}s`;
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  containers.forEach(c => observer.observe(c));
}

// ---- MAGNETIC BUTTONS ----
function initMagneticButtons() {
  document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) translateY(-2px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ---- SMOOTH HOVER TILT for cards ----
function initCardTilt() {
  document.querySelectorAll('.feature-card, .job-card, .glass-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -4;
      const rotateY = ((x - cx) / cx) *  4;
      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease';
    });
  });
}

// ---- CURSOR GLOW EFFECT ----
function initCursorGlow() {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; pointer-events: none; z-index: 9999;
    width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: opacity 0.3s;
  `;
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth follow
  function animate() {
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    glow.style.left = glowX + 'px';
    glow.style.top  = glowY + 'px';
    requestAnimationFrame(animate);
  }
  animate();

  // Hide on mobile
  if (window.matchMedia('(pointer: coarse)').matches) {
    glow.style.display = 'none';
  }
}

// ---- SCROLL PROGRESS BAR ----
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0; z-index: 9998;
    height: 2px; width: 0%;
    background: linear-gradient(90deg, #7c3aed, #06b6d4);
    transition: width 0.1s linear;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = ((scrollTop / docHeight) * 100) + '%';
  }, { passive: true });
}

// ---- SMOOTH NUMBER TICKER ----
function animateNumber(el, from, to, duration = 1200) {
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(from + (to - from) * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

// ---- LAZY IMAGE LOAD ----
function initLazyImages() {
  const images = document.querySelectorAll('img[data-src]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      img.style.animation = 'fadeIn 0.4s ease';
      observer.unobserve(img);
    });
  });
  images.forEach(img => observer.observe(img));
}

// ---- PAGE TRANSITION ----
function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(link => {
    // Only internal page links
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.style.opacity = '0';
      document.body.style.transition = 'opacity 0.2s ease';
      setTimeout(() => {
        window.location.href = href;
      }, 200);
    });
  });

  // Fade in on load
  document.body.style.opacity = '0';
  requestAnimationFrame(() => {
    document.body.style.transition = 'opacity 0.3s ease';
    document.body.style.opacity = '1';
  });
}

// ---- INIT ALL ----
document.addEventListener('DOMContentLoaded', () => {
  initParallax();
  initStaggerOnEnter();
  initScrollProgress();
  initLazyImages();

  // Only on desktop (avoid on touch/mobile for performance)
  if (!window.matchMedia('(pointer: coarse)').matches) {
    initMagneticButtons();
    initCardTilt();
    initCursorGlow();
  }

  // Respect reduced motion
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    initPageTransitions();
  }
});