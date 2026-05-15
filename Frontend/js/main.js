// ============================================
// CAREERSPHERE — MAIN JS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initThemeToggle();
  initTypedText();
  initCounterAnimation();
  initScrollReveal();
  initSearchSuggestions();
  initTrendingJobs();
  initButtonRipple();
  initHamburger();
  initLoadingScreen();
});

// ---- LOADING SCREEN ----
function initLoadingScreen() {
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.innerHTML = `
    <div class="loading-logo">◈ CareerSphere</div>
    <div class="loading-bar"><div class="loading-bar-fill"></div></div>
  `;
  document.body.prepend(overlay);
  setTimeout(() => overlay.classList.add('hidden'), 1500);
}

// ---- NAVBAR SCROLL EFFECT ----
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ---- HAMBURGER MENU ----
function initHamburger() {
  const btn = document.getElementById('hamburger');
  if (!btn) return;
  const navLinks = document.querySelector('.nav-links');
  btn.addEventListener('click', () => {
    const open = navLinks.style.display === 'flex';
    navLinks.style.display = open ? 'none' : 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.position = 'absolute';
    navLinks.style.top = '70px';
    navLinks.style.left = '0';
    navLinks.style.right = '0';
    navLinks.style.background = 'var(--bg-2)';
    navLinks.style.padding = '16px';
    navLinks.style.borderBottom = '1px solid var(--border)';
    navLinks.style.zIndex = '999';
  });
}

// ---- THEME TOGGLE ----
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const saved = localStorage.getItem('cs-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('cs-theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const icon = document.querySelector('.theme-icon');
  if (icon) icon.textContent = theme === 'dark' ? '☽' : '☀';
}

// ---- TYPED TEXT ANIMATION ----
function initTypedText() {
  const el = document.getElementById('typedText');
  if (!el) return;

  const words = [
    'Dream Job',
    'Career Move',
    'Big Break',
    'Next Chapter',
    'Perfect Role',
  ];

  let wordIndex = 0, charIndex = 0, isDeleting = false;

  function type() {
    const current = words[wordIndex];
    if (isDeleting) {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 60 : 100;

    if (!isDeleting && charIndex === current.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }
  setTimeout(type, 800);
}

// ---- COUNTER ANIMATION ----
function initCounterAnimation() {
  const counters = document.querySelectorAll('.stat-number');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      animateCount(el, target);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

function animateCount(el, target) {
  const duration = 2000;
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(update);
}

// ---- SCROLL REVEAL ----
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ---- SEARCH SUGGESTIONS ----
const SUGGESTIONS = [
  'React Developer', 'Node.js Engineer', 'Data Scientist',
  'Product Manager', 'UI/UX Designer', 'DevOps Engineer',
  'Machine Learning Engineer', 'Full Stack Developer',
  'Android Developer', 'iOS Developer', 'Blockchain Developer',
  'Cloud Architect', 'Cybersecurity Analyst', 'Business Analyst',
];

function initSearchSuggestions() {
  const input = document.getElementById('searchInput');
  const container = document.getElementById('searchSuggestions');
  if (!input || !container) return;

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    if (!query) { container.style.display = 'none'; return; }

    const matches = SUGGESTIONS.filter(s => s.toLowerCase().includes(query)).slice(0, 6);
    if (!matches.length) { container.style.display = 'none'; return; }

    container.innerHTML = matches.map(s => `
      <div class="suggestion-item">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        ${highlight(s, query)}
      </div>
    `).join('');

    container.style.display = 'block';

    container.querySelectorAll('.suggestion-item').forEach((item, i) => {
      item.addEventListener('click', () => {
        input.value = matches[i];
        container.style.display = 'none';
      });
    });
  });

  document.addEventListener('click', e => {
    if (!input.contains(e.target)) container.style.display = 'none';
  });
}

function highlight(text, query) {
  const re = new RegExp(`(${query})`, 'gi');
  return text.replace(re, '<strong style="color:var(--accent)">$1</strong>');
}

// ---- TRENDING JOBS ----
const SAMPLE_JOBS = [
  { title: 'Senior React Developer', company: 'Flipkart', logo: 'FL', color: '#F79009', location: 'Bengaluru', type: 'Remote', salary: '₹28–40 LPA', tags: ['React', 'TypeScript', 'Node.js'] },
  { title: 'ML Engineer', company: 'Google', logo: 'GO', color: '#4285F4', location: 'Hyderabad', type: 'Hybrid', salary: '₹45–70 LPA', tags: ['Python', 'TensorFlow', 'MLOps'] },
  { title: 'Product Manager', company: 'Razorpay', logo: 'RZ', color: '#2CB5E8', location: 'Bengaluru', type: 'On-site', salary: '₹35–55 LPA', tags: ['Fintech', 'Agile', 'SQL'] },
  { title: 'DevOps Engineer', company: 'Infosys', logo: 'IN', color: '#007DC6', location: 'Pune', type: 'Hybrid', salary: '₹18–28 LPA', tags: ['AWS', 'Docker', 'Kubernetes'] },
  { title: 'UI/UX Designer', company: 'Swiggy', logo: 'SW', color: '#FC8019', location: 'Bengaluru', type: 'Remote', salary: '₹20–32 LPA', tags: ['Figma', 'Design Systems', 'User Research'] },
  { title: 'Backend Engineer', company: 'Zepto', logo: 'ZE', color: '#7C3AED', location: 'Mumbai', type: 'On-site', salary: '₹22–36 LPA', tags: ['Go', 'PostgreSQL', 'Redis'] },
];

function initTrendingJobs() {
  const container = document.getElementById('trendingJobs');
  if (!container) return;

  // Show skeletons first
  container.innerHTML = Array(6).fill(`
    <div class="glass-card job-card">
      <div class="job-card-header">
        <div class="skeleton skeleton-avatar"></div>
        <div style="flex:1">
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-text short"></div>
        </div>
      </div>
      <div class="skeleton skeleton-text wide"></div>
      <div class="skeleton skeleton-btn" style="margin-top:16px"></div>
    </div>
  `).join('');

  // Simulate load
  setTimeout(() => {
    container.innerHTML = SAMPLE_JOBS.map((job, i) => `
      <div class="glass-card job-card reveal" style="--reveal-delay:${i * 0.08}s" onclick="window.location='pages/jobs.html'">
        <div class="job-card-header">
          <div class="job-company-logo" style="
            background: ${job.color}22;
            border: 1px solid ${job.color}44;
            display:flex; align-items:center; justify-content:center;
            font-weight:700; font-size:0.75rem; color:${job.color};
            width:48px; height:48px; border-radius:10px;
          ">${job.logo}</div>
          <div>
            <p class="job-title">${job.title}</p>
            <p class="job-company">${job.company} · ${job.location}</p>
          </div>
        </div>
        <div class="job-tags">
          ${job.tags.map(t => `<span class="job-tag">${t}</span>`).join('')}
        </div>
        <div class="job-meta">
          <span class="job-salary">${job.salary}</span>
          <span class="job-type">${job.type}</span>
        </div>
      </div>
    `).join('');

    // Re-init scroll reveal for new cards
    initScrollReveal();
  }, 1200);
}

// ---- BUTTON RIPPLE ----
function initButtonRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const size = Math.max(rect.width, rect.height) * 2;

    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${x - size / 2}px;
      top: ${y - size / 2}px;
    `;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
}

// ---- TOAST UTILITY (global) ----
window.showToast = function(title, msg, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <div class="toast-body">
      <p class="toast-title">${title}</p>
      ${msg ? `<p class="toast-msg">${msg}</p>` : ''}
    </div>
    <button class="toast-close" onclick="removeToast(this.parentElement)">×</button>
  `;
  container.appendChild(toast);
  setTimeout(() => removeToast(toast), 4000);
};

window.removeToast = function(toast) {
  toast.classList.add('removing');
  setTimeout(() => toast.remove(), 300);
};

// ---- MODAL UTILITY (global) ----
window.openModal = function(id) {
  const overlay = document.getElementById(id);
  if (overlay) overlay.classList.add('open');
};
window.closeModal = function(id) {
  const overlay = document.getElementById(id);
  if (overlay) overlay.classList.remove('open');
};
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});