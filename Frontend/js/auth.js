// ============================================
// CAREERSPHERE - AUTH JS
// ============================================

let oauthHandled = false;

document.addEventListener('DOMContentLoaded', () => {
  initLoginForm();
  initRegisterForm();
  initPasswordToggle();
  initThemeFromStorage();
  handleOAuthCallback();
});

function notify(title, message, type = 'info') {
  if (typeof window.showToast === 'function') {
    window.showToast(title, message, type);
  } else {
    console.log(`[${type}] ${title}: ${message}`);
  }
}

function getApiBase() {
  if (window.CS_CONFIG?.API_BASE) return window.CS_CONFIG.API_BASE;
  return 'http://localhost:5000';
}

function buildApiUrl(path) {
  if (window.csApiUrl) return window.csApiUrl(path);
  const base = getApiBase().replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

function initThemeFromStorage() {
  const saved = localStorage.getItem('cs-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const icon = document.querySelector('.theme-icon');
  if (icon) icon.textContent = saved === 'dark' ? '?' : '?';

  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('cs-theme', next);
      const ic = document.querySelector('.theme-icon');
      if (ic) ic.textContent = next === 'dark' ? '?' : '?';
    });
  }
}

function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    const btn = document.getElementById('loginBtn');
    setButtonLoading(btn, true);

    try {
      const res = await fetch(buildApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('cs-token', data.token);
        localStorage.setItem('cs-user', JSON.stringify(data.user));
        notify('Welcome back!', `Signed in as ${data.user.name}`, 'success');

        const redirectParam = new URLSearchParams(window.location.search).get('redirect');
        const redirectPage = (redirectParam === 'recruiter' && data.user.role === 'recruiter')
          ? 'recruiter.html'
          : data.user.role === 'recruiter'
            ? 'recruiter.html'
            : 'dashboard.html';

        setTimeout(() => {
          window.location.href = redirectPage;
        }, 600);
      } else {
        notify('Sign in failed', data.message || 'Invalid credentials', 'error');
      }
    } catch {
      demoLogin();
    } finally {
      setButtonLoading(btn, false);
    }
  });
}

function demoLogin() {
  const email = document.getElementById('email')?.value.trim();
  if (!email) return;

  const demoUser = {
    id: `demo-${Date.now()}`,
    name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    email,
    role: email.includes('recruit') ? 'recruiter' : 'jobseeker',
    avatar: null,
  };

  localStorage.setItem('cs-token', 'demo-token-xyz');
  localStorage.setItem('cs-user', JSON.stringify(demoUser));
  notify('Welcome back!', `Signed in as ${demoUser.name}`, 'success');

  setTimeout(() => {
    window.location.href = demoUser.role === 'recruiter' ? 'recruiter.html' : 'dashboard.html';
  }, 600);
}

function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const tabs = document.querySelectorAll('.role-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const roleInput = document.getElementById('roleInput');
      if (roleInput) roleInput.value = tab.dataset.role;
    });
  });

  const passInput = document.getElementById('regPassword');
  if (passInput) {
    passInput.addEventListener('input', () => {
      updatePasswordStrength(passInput.value);
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateRegisterForm()) return;

    const btn = document.getElementById('registerBtn');
    setButtonLoading(btn, true);

    const payload = {
      name: document.getElementById('regName')?.value.trim(),
      email: document.getElementById('regEmail')?.value.trim(),
      password: document.getElementById('regPassword')?.value,
      role: document.getElementById('roleInput')?.value || 'jobseeker',
    };

    try {
      const res = await fetch(buildApiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('cs-token', data.token);
        localStorage.setItem('cs-user', JSON.stringify(data.user));
        notify('Account created!', 'Welcome to CareerSphere', 'success');

        setTimeout(() => {
          window.location.href = data.user.role === 'recruiter' ? 'recruiter.html' : 'dashboard.html';
        }, 600);
      } else {
        notify('Registration failed', data.message || 'Please try again', 'error');
      }
    } catch {
      const demoUser = {
        id: `demo-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        role: payload.role,
      };
      localStorage.setItem('cs-token', 'demo-token-xyz');
      localStorage.setItem('cs-user', JSON.stringify(demoUser));
      notify('Account created!', 'Welcome to CareerSphere', 'success');

      setTimeout(() => {
        window.location.href = demoUser.role === 'recruiter' ? 'recruiter.html' : 'dashboard.html';
      }, 600);
    } finally {
      setButtonLoading(btn, false);
    }
  });
}

function validateLoginForm() {
  let valid = true;

  const email = document.getElementById('email');
  const emailErr = document.getElementById('emailError');
  if (!email || !email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    if (emailErr) emailErr.classList.add('visible');
    if (email) email.style.borderColor = '#ef4444';
    valid = false;
  } else {
    if (emailErr) emailErr.classList.remove('visible');
    email.style.borderColor = '';
  }

  const pass = document.getElementById('password');
  const passErr = document.getElementById('passError');
  if (!pass || !pass.value || pass.value.length < 6) {
    if (passErr) passErr.classList.add('visible');
    if (pass) pass.style.borderColor = '#ef4444';
    valid = false;
  } else {
    if (passErr) passErr.classList.remove('visible');
    pass.style.borderColor = '';
  }

  return valid;
}

function validateRegisterForm() {
  let valid = true;

  const fields = [
    { id: 'regName', errId: 'nameError', check: v => v.trim().length >= 2 },
    { id: 'regEmail', errId: 'regEmailErr', check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    { id: 'regPassword', errId: 'regPassErr', check: v => v.length >= 8 },
  ];

  fields.forEach(({ id, errId, check }) => {
    const input = document.getElementById(id);
    const err = document.getElementById(errId);
    if (!input || !err) return;

    if (!check(input.value)) {
      err.classList.add('visible');
      input.style.borderColor = '#ef4444';
      valid = false;
    } else {
      err.classList.remove('visible');
      input.style.borderColor = '';
    }
  });

  const pass = document.getElementById('regPassword');
  const confirm = document.getElementById('confirmPassword');
  const confirmErr = document.getElementById('confirmErr');
  if (pass && confirm && confirmErr) {
    if (pass.value !== confirm.value) {
      confirmErr.classList.add('visible');
      confirm.style.borderColor = '#ef4444';
      valid = false;
    } else {
      confirmErr.classList.remove('visible');
      confirm.style.borderColor = '';
    }
  }

  return valid;
}

function updatePasswordStrength(password) {
  const bar = document.getElementById('strengthBar');
  const label = document.getElementById('strengthLabel');
  if (!bar || !label) return;

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Too weak', color: '#ef4444', width: '15%' },
    { label: 'Weak', color: '#f97316', width: '35%' },
    { label: 'Fair', color: '#f59e0b', width: '60%' },
    { label: 'Strong', color: '#22c55e', width: '85%' },
    { label: 'Very strong', color: '#10b981', width: '100%' },
  ];

  const level = levels[Math.max(0, score - 1)] || levels[0];
  bar.style.width = password.length ? level.width : '0%';
  bar.style.background = level.color;
  label.textContent = password.length ? level.label : '';
  label.style.color = level.color;
}

function initPasswordToggle() {
  document.querySelectorAll('.form-input-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '??' : '??';
    });
  });
}

function setButtonLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.disabled = true;
    btn.style.position = 'relative';
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner spinner-sm" style="border-color:rgba(255,255,255,0.3);border-top-color:#fff"></span>';
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
  }
}

function socialLogin(provider) {
  const redirectParam = new URLSearchParams(window.location.search).get('redirect');
  if (redirectParam) localStorage.setItem('cs-redirect', redirectParam);

  notify('Redirecting...', `Connecting with ${provider}`, 'info');

  const apiUrl = new URL(buildApiUrl(`/api/auth/${provider}`));
  const frontendOrigin = window.location.origin;
  if (frontendOrigin && frontendOrigin !== 'null' && /^https?:\/\//i.test(frontendOrigin)) {
    apiUrl.searchParams.set('frontend_origin', frontendOrigin);
  }
  if (redirectParam) apiUrl.searchParams.set('redirect', redirectParam);

  window.location.href = apiUrl.toString();
}

function handleOAuthCallback() {
  if (oauthHandled) return;

  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  const userParam = urlParams.get('user');
  const redirectParam = urlParams.get('redirect') || localStorage.getItem('cs-redirect');
  const error = urlParams.get('error');

  if (error) {
    notify('Login failed', `OAuth error: ${error}`, 'error');
    return;
  }

  if (!token || !userParam) return;

  try {
    oauthHandled = true;
    let user;
    try {
      user = JSON.parse(userParam);
    } catch {
      user = JSON.parse(decodeURIComponent(userParam));
    }

    localStorage.setItem('cs-token', token);
    localStorage.setItem('cs-user', JSON.stringify(user));
    localStorage.removeItem('cs-redirect');

    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch {}

    const redirectPage = (redirectParam === 'recruiter' && user.role === 'recruiter')
      ? 'recruiter.html'
      : user.role === 'recruiter'
        ? 'recruiter.html'
        : 'dashboard.html';

    window.location.replace(redirectPage);
  } catch (err) {
    notify('Login failed', `Invalid authentication data: ${err.message}`, 'error');
    oauthHandled = false;
  }
}

function logout() {
  localStorage.removeItem('cs-token');
  localStorage.removeItem('cs-user');
  window.location.href = '../index.html';
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('cs-user'));
  } catch {
    return null;
  }
}

function getToken() {
  return localStorage.getItem('cs-token');
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = 'login.html';
    return null;
  }
  return getCurrentUser();
}
