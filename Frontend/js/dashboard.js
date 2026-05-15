// ============================================
// CAREERSPHERE — DASHBOARD JS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  loadUserInfo();
  initGreeting();
  initCounterAnimation();
  loadFeedPosts();
  loadRightPanel();
  loadNotifications();
});

// ---- USER INFO ----
function loadUserInfo() {
  const user = getCurrentUser();
  if (!user) return;

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const navName = document.getElementById('userNameNav');
  const navAvatar = document.getElementById('userAvatarNav');
  const composerAvatar = document.getElementById('composerAvatar');

  if (navName) navName.textContent = user.name.split(' ')[0];
  if (navAvatar) navAvatar.textContent = initials;
  if (composerAvatar) composerAvatar.textContent = initials;
}

function initGreeting() {
  const el = document.getElementById('dashGreeting');
  if (!el) return;
  const user = getCurrentUser();
  const name = user ? user.name.split(' ')[0] : 'there';
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  el.textContent = `${greet}, ${name}! 👋`;
}

// ---- COUNTER ANIMATION ----
function initCounterAnimation() {
  const counters = document.querySelectorAll('.stat-card-value[data-target]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current).toLocaleString();
        if (current >= target) clearInterval(timer);
      }, 16);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

// ---- FEED POSTS ----
const FEED_DATA = [
  {
    name: 'Priya Sharma', role: 'Product Designer @ Figma', initials: 'PS', color: '#7c3aed',
    time: '2h ago', liked: false, likes: 48, comments: 12,
    body: `🎉 Thrilled to share that I just got promoted to Senior Product Designer! 

The journey wasn't easy — 2 years of late nights, countless iterations, and learning from incredible mentors. Grateful to the team at <span class="post-tag">#Figma</span> for believing in me. 

If you're early in your design career: trust the process. Your work speaks for itself. 🙏

<span class="post-tag">#ProductDesign</span> <span class="post-tag">#CareerGrowth</span>`,
  },
  {
    name: 'Rahul Verma', role: 'ML Engineer @ Google', initials: 'RV', color: '#06b6d4',
    time: '5h ago', liked: true, likes: 134, comments: 27,
    body: `Hot take: The best investment you can make in 2025 is learning <span class="post-tag">#LLM</span> fine-tuning.

Not because it's trendy — but because every company with data is going to need engineers who can customize foundation models for their domain.

I went from 0 to building production RAG pipelines in 3 months. Here's what actually helped (thread):

1/ Start with LangChain basics — but don't stop there
2/ Learn embeddings & vector databases deeply
3/ Build something real, even if it's a side project

<span class="post-tag">#MachineLearning</span> <span class="post-tag">#AI</span>`,
  },
  {
    name: 'Sneha Iyer', role: 'Hiring Manager @ Razorpay', initials: 'SI', color: '#f59e0b',
    time: '1d ago', liked: false, likes: 89, comments: 44,
    body: `We're hiring! 🚀 Razorpay is looking for:

💙 Senior Backend Engineers (Go, Java)
💜 Full Stack Developers (React + Node)
🧡 Product Managers (Payments domain)

All roles are hybrid, Bengaluru-based. Competitive comp + ESOPs.

Drop your resume in the comments or DM me directly. Looking for people who are passionate about fintech and want to build at scale.

<span class="post-tag">#Hiring</span> <span class="post-tag">#TechJobs</span> <span class="post-tag">#Bengaluru</span>`,
  },
];

function loadFeedPosts() {
  const container = document.getElementById('feedPosts');
  if (!container) return;

  // Skeleton
  container.innerHTML = Array(3).fill(`
    <div class="feed-post" style="padding:16px">
      <div style="display:flex;gap:12px;margin-bottom:16px">
        <div class="skeleton skeleton-avatar"></div>
        <div style="flex:1"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text short"></div></div>
      </div>
      <div class="skeleton skeleton-text wide"></div>
      <div class="skeleton skeleton-text" style="width:90%"></div>
      <div class="skeleton skeleton-text" style="width:70%;margin-top:4px"></div>
    </div>
  `).join('');

  setTimeout(() => {
    container.innerHTML = FEED_DATA.map((post, i) => buildPost(post, i)).join('');
  }, 800);
}

function buildPost(post, i) {
  return `
    <div class="feed-post" id="post-${i}">
      <div class="post-header">
        <div class="post-avatar" style="background: linear-gradient(135deg, ${post.color}, ${post.color}aa)">${post.initials}</div>
        <div>
          <p class="post-user-name">${post.name}</p>
          <p class="post-user-role">${post.role}</p>
        </div>
        <span class="post-time">${post.time}</span>
      </div>
      <div class="post-body">${post.body}</div>
      <div class="post-actions">
        <button class="post-action-btn ${post.liked ? 'liked' : ''}" onclick="toggleLike(${i}, this)">
          ${post.liked ? '❤️' : '🤍'} <span class="like-count">${post.likes}</span>
        </button>
        <button class="post-action-btn">💬 ${post.comments}</button>
        <button class="post-action-btn">🔁 Share</button>
        <button class="post-action-btn">📤 Send</button>
      </div>
    </div>
  `;
}

function toggleLike(i, btn) {
  const post = FEED_DATA[i];
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  btn.classList.toggle('liked', post.liked);
  const heart = btn.querySelector('span') ? btn : btn;
  btn.innerHTML = `${post.liked ? '❤️' : '🤍'} <span class="like-count">${post.likes}</span>`;
  if (post.liked) btn.style.animation = 'none';
}

function submitPost() {
  const textarea = document.querySelector('.composer-input');
  const text = textarea?.value?.trim();
  if (!text) { showToast('Empty post', 'Write something first!', 'warning'); return; }

  const user = getCurrentUser();
  const initials = user ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'ME';

  const newPost = {
    name: user?.name || 'You', role: 'CareerSphere Member',
    initials, color: '#7c3aed', time: 'Just now',
    liked: false, likes: 0, comments: 0, body: text,
  };

  FEED_DATA.unshift(newPost);
  const container = document.getElementById('feedPosts');
  const postEl = document.createElement('div');
  postEl.innerHTML = buildPost(newPost, 0);
  const child = postEl.firstElementChild;
  child.style.animation = 'fadeUp 0.4s ease forwards';
  container.prepend(child);
  textarea.value = '';
  showToast('Posted!', 'Your update is live', 'success');
}

// ---- RIGHT PANEL ----
const RIGHT_JOBS = [
  { title: 'React Developer', company: 'Zomato', logo: 'ZO', color: '#E23744', salary: '₹22–32 LPA' },
  { title: 'Data Analyst', company: 'CRED', logo: 'CR', color: '#1A1A2E', salary: '₹18–26 LPA' },
  { title: 'iOS Developer', company: 'PhonePe', logo: 'PP', color: '#5F259F', salary: '₹25–40 LPA' },
];

const RIGHT_PEOPLE = [
  { name: 'Amit Shah', role: 'Frontend Dev @ Swiggy', initials: 'AS', color: '#FC8019' },
  { name: 'Meera Nair', role: 'PM @ Paytm', initials: 'MN', color: '#00BAF2' },
  { name: 'Dev Patel', role: 'ML Eng @ Microsoft', initials: 'DP', color: '#0078D4' },
];

function loadRightPanel() {
  const jobsEl = document.getElementById('rightJobs');
  if (jobsEl) {
    jobsEl.innerHTML = RIGHT_JOBS.map(j => `
      <div class="job-suggestion">
        <div class="job-sug-logo" style="background:${j.color}22;color:${j.color};border:1px solid ${j.color}44">${j.logo}</div>
        <div>
          <p class="job-sug-title">${j.title}</p>
          <p class="job-sug-company">${j.company} · ${j.salary}</p>
        </div>
        <button class="btn btn-primary job-sug-apply" style="padding:5px 12px;font-size:0.75rem" onclick="applyJob('${j.title}')">Apply</button>
      </div>
    `).join('');
  }

  const peopleEl = document.getElementById('rightPeople');
  if (peopleEl) {
    peopleEl.innerHTML = RIGHT_PEOPLE.map((p, i) => `
      <div class="connect-person">
        <div class="person-avatar" style="background:linear-gradient(135deg,${p.color},${p.color}99)">${p.initials}</div>
        <div>
          <p class="person-name">${p.name}</p>
          <p class="person-role">${p.role}</p>
        </div>
        <button class="connect-btn" id="conn-${i}" onclick="connectPerson(${i},'${p.name}')">+ Connect</button>
      </div>
    `).join('');
  }
}

function applyJob(title) {
  showToast('Application Sent! 🚀', `Applied for ${title}`, 'success');
}

function connectPerson(i, name) {
  const btn = document.getElementById(`conn-${i}`);
  if (!btn) return;
  btn.textContent = '✓ Connected';
  btn.classList.add('connected');
  btn.onclick = null;
  showToast('Connection Sent!', `Request sent to ${name}`, 'info');
}

// ---- NOTIFICATIONS ----
const NOTIFICATIONS = [
  { icon: '💼', title: 'New job match', msg: 'Senior React Developer at Flipkart matches your profile', time: '5m ago' },
  { icon: '🔗', title: 'Connection request', msg: 'Priya Sharma wants to connect with you', time: '30m ago' },
  { icon: '👁', title: 'Profile viewed', msg: 'A recruiter from Google viewed your profile', time: '2h ago' },
  { icon: '💬', title: 'New message', msg: 'Rahul: "Are you available for an interview this week?"', time: '3h ago' },
  { icon: '🏆', title: 'Skill endorsed', msg: 'Meera endorsed your React skill', time: '1d ago' },
];

function loadNotifications() {
  const el = document.getElementById('notifList');
  if (!el) return;
  el.innerHTML = NOTIFICATIONS.map(n => `
    <div style="display:flex;gap:12px;padding:12px;border-radius:var(--radius-sm);cursor:pointer;transition:background 0.2s" onmouseenter="this.style.background='var(--surface)'" onmouseleave="this.style.background='transparent'">
      <span style="font-size:1.3rem">${n.icon}</span>
      <div>
        <p style="font-size:0.85rem;font-weight:600;margin-bottom:2px">${n.title}</p>
        <p style="font-size:0.78rem;color:var(--text-secondary);line-height:1.4">${n.msg}</p>
        <p style="font-size:0.72rem;color:var(--text-muted);margin-top:4px">${n.time}</p>
      </div>
    </div>
  `).join('');
}
