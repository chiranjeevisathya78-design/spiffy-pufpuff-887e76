// ============================================
// CAREERSPHERE - MESSAGES JS
// ============================================

const CONVERSATIONS = [
  {
    id: 1, name: 'Priya Sharma', initials: 'PS', color: '#7c3aed', online: true, unread: 2,
    lastMsg: 'That sounds great! When are you available?', time: '2m',
    messages: [
      { from: 'them', text: 'Hi! I saw your profile on CareerSphere. Very impressive background!', time: '10:30 AM' },
      { from: 'me', text: 'Thank you! I appreciate that.', time: '10:32 AM' },
      { from: 'them', text: 'We have an opening for a Senior Frontend Developer at our company. Would you be interested in exploring it?', time: '10:35 AM' },
      { from: 'me', text: 'Absolutely, I would love to hear more about it. What is the role?', time: '10:38 AM' },
      { from: 'them', text: 'It is a leadership role on our core product team. React + TypeScript stack. Hybrid from Bengaluru.', time: '10:40 AM' },
      { from: 'them', text: 'That sounds great! When are you available?', time: '10:41 AM' }
    ]
  },
  {
    id: 2, name: 'Rahul Verma', initials: 'RV', color: '#06b6d4', online: true, unread: 0,
    lastMsg: 'See you at 3pm tomorrow then!', time: '1h',
    messages: [
      { from: 'them', text: 'Hey! Are you free for a quick call to discuss the ML Engineer role at Google?', time: 'Yesterday' },
      { from: 'me', text: 'Sure! How about tomorrow at 3pm?', time: 'Yesterday' },
      { from: 'them', text: 'See you at 3pm tomorrow then!', time: 'Yesterday' }
    ]
  },
  {
    id: 3, name: 'Sneha Iyer', initials: 'SI', color: '#f59e0b', online: false, unread: 1,
    lastMsg: 'Please review the JD and let me know', time: '3h',
    messages: [
      { from: 'them', text: 'Hello! I am the hiring manager at Razorpay. We are looking for a PM with fintech experience.', time: '9:00 AM' },
      { from: 'them', text: 'Please review the JD and let me know', time: '9:02 AM' }
    ]
  },
  {
    id: 4, name: 'Amit Shah', initials: 'AS', color: '#10b981', online: false, unread: 0,
    lastMsg: 'Thanks for connecting!', time: '1d',
    messages: [
      { from: 'me', text: 'Hi Amit! I came across your profile and would love to connect.', time: 'Mon' },
      { from: 'them', text: 'Thanks for connecting!', time: 'Mon' }
    ]
  },
  {
    id: 5, name: 'Dev Patel', initials: 'DP', color: '#ef4444', online: true, unread: 0,
    lastMsg: 'I will forward your resume to the hiring team', time: '2d',
    messages: [
      { from: 'me', text: 'Hi Dev, do you know of any openings at Microsoft for a backend developer role?', time: 'Sun' },
      { from: 'them', text: 'Yes! We are hiring for a few backend positions. Let me check what is open.', time: 'Sun' },
      { from: 'them', text: 'I will forward your resume to the hiring team', time: 'Sun' }
    ]
  }
];

let activeConvId = null;
let allConversations = [...CONVERSATIONS];
let typingTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;

  renderConversations(allConversations);

  const targetName = new URLSearchParams(window.location.search).get('user');
  if (targetName) {
    const match = CONVERSATIONS.find(c => c.name.toLowerCase() === targetName.toLowerCase());
    setTimeout(() => openConversation(match ? match.id : 1), 300);
  } else {
    setTimeout(() => openConversation(1), 300);
  }
});

function renderConversations(convs) {
  const list = document.getElementById('convList');
  if (!list) return;

  if (!convs.length) {
    list.innerHTML = '<div style="padding:40px 16px;text-align:center;color:var(--text-muted);font-size:0.85rem">No conversations found</div>';
    return;
  }

  list.innerHTML = convs.map(c => `
    <div class="conv-item ${activeConvId === c.id ? 'active' : ''} ${c.unread ? 'unread' : ''}"
         id="conv-${c.id}" onclick="openConversation(${c.id})">
      <div class="conv-avatar" style="background:linear-gradient(135deg,${c.color},${c.color}99)">
        ${c.initials}
        ${c.online ? '<span class="online-dot"></span>' : ''}
      </div>
      <div class="conv-info">
        <div class="conv-top">
          <span class="conv-name">${escapeHtml(c.name)}</span>
          <span class="conv-time">${escapeHtml(c.time)}</span>
        </div>
        <p class="conv-preview">${escapeHtml(c.lastMsg)}</p>
      </div>
      ${c.unread ? `<span class="conv-badge">${c.unread}</span>` : ''}
    </div>
  `).join('');
}

function openConversation(id) {
  const conv = CONVERSATIONS.find(c => c.id === id);
  if (!conv) return;

  activeConvId = id;
  conv.unread = 0;

  document.querySelectorAll('.conv-item').forEach(el => el.classList.remove('active'));
  document.getElementById(`conv-${id}`)?.classList.add('active');
  document.getElementById(`conv-${id}`)?.classList.remove('unread');
  const badge = document.querySelector(`#conv-${id} .conv-badge`);
  if (badge) badge.remove();

  document.getElementById('chatEmpty').style.display = 'none';
  document.getElementById('chatHeader').style.display = 'flex';
  document.getElementById('messagesArea').style.display = 'flex';
  document.getElementById('chatInputArea').style.display = 'block';

  const avatar = document.getElementById('chatHeaderAvatar');
  const name = document.getElementById('chatHeaderName');
  const status = document.getElementById('chatHeaderStatus');

  if (avatar) {
    avatar.textContent = conv.initials;
    avatar.style.background = `linear-gradient(135deg,${conv.color},${conv.color}99)`;
  }
  if (name) name.textContent = conv.name;
  if (status) {
    status.textContent = conv.online ? 'Online' : 'Last seen recently';
    status.style.color = conv.online ? '#10b981' : 'var(--text-muted)';
  }

  renderMessages(conv);
  focusInput();
}

function renderMessages(conv) {
  const area = document.getElementById('messagesArea');
  if (!area) return;

  let html = '<div class="msg-date-divider">Today</div>';

  conv.messages.forEach((msg, i) => {
    const isMe = msg.from === 'me';
    const showAvatar = !isMe && (i === 0 || conv.messages[i - 1]?.from !== 'them');

    html += `
      <div class="msg-group">
        <div class="msg-row ${isMe ? 'sent' : ''}">
          ${!isMe && showAvatar
            ? `<div class="msg-sender-avatar" style="background:linear-gradient(135deg,${conv.color},${conv.color}99)">${conv.initials}</div>`
            : '<div style="width:28px;flex-shrink:0"></div>'}
          <div>
            <div class="message-bubble ${isMe ? 'sent' : 'received'}">${formatMessage(msg.text)}</div>
            <p class="msg-time">${escapeHtml(msg.time)}</p>
          </div>
        </div>
      </div>
    `;
  });

  area.innerHTML = html;
  scrollMessagesToBottom();
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input?.value?.trim();
  if (!text || !activeConvId) return;

  const conv = CONVERSATIONS.find(c => c.id === activeConvId);
  if (!conv) return;

  const timeStr = getTimeLabel();

  conv.messages.push({ from: 'me', text, time: timeStr });
  conv.lastMsg = text;
  conv.time = 'now';

  input.value = '';
  input.style.height = 'auto';

  renderMessages(conv);
  renderConversations(allConversations);

  const reply = buildSmartReply(text);
  showTyping(conv, reply);
}

function showTyping(conv, replyText) {
  if (typingTimeout) clearTimeout(typingTimeout);

  const area = document.getElementById('messagesArea');
  if (!area) return;

  const typingEl = document.createElement('div');
  typingEl.className = 'msg-row';
  typingEl.innerHTML = `
    <div class="msg-sender-avatar" style="background:linear-gradient(135deg,${conv.color},${conv.color}99)">${conv.initials}</div>
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;

  area.appendChild(typingEl);
  scrollMessagesToBottom();

  typingTimeout = setTimeout(() => {
    typingEl.remove();

    const timeStr = getTimeLabel();
    conv.messages.push({ from: 'them', text: replyText, time: timeStr });
    conv.lastMsg = replyText;
    conv.time = 'now';

    renderMessages(conv);
    renderConversations(allConversations);
  }, 1200 + Math.floor(Math.random() * 1500));
}

function handleChatKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function filterConversations(query) {
  const q = query.toLowerCase();
  const filtered = CONVERSATIONS.filter(c =>
    c.name.toLowerCase().includes(q) || c.lastMsg.toLowerCase().includes(q)
  );
  renderConversations(filtered);
}

function focusInput() {
  setTimeout(() => document.getElementById('chatInput')?.focus(), 100);
}

function getTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function scrollMessagesToBottom() {
  const area = document.getElementById('messagesArea');
  if (!area) return;
  area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' });
}

function formatMessage(text) {
  return escapeHtml(text).replace(/\n/g, '<br>');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildSmartReply(input) {
  const text = input.toLowerCase();

  if (text.includes('interview') || text.includes('schedule') || text.includes('available')) {
    return 'Great. I can do tomorrow between 11:00 AM and 4:00 PM. Share a slot that works for you.';
  }

  if (text.includes('resume') || text.includes('cv')) {
    return 'Please share your latest resume. I will review and forward it to the hiring panel today.';
  }

  if (text.includes('salary') || text.includes('ctc') || text.includes('compensation')) {
    return 'The compensation is flexible based on experience. We can discuss exact numbers after the first round.';
  }

  if (text.includes('remote') || text.includes('hybrid') || text.includes('location')) {
    return 'This role is hybrid with 2 to 3 days from office. Location is Bengaluru.';
  }

  if (text.includes('thanks') || text.includes('thank you')) {
    return 'You are welcome. Happy to help. Let me know if you want me to share the JD as well.';
  }

  const generalReplies = [
    'Thanks for the update. I will review this and get back shortly.',
    'This looks good. Can you also share your notice period and current location?',
    'Understood. Let us move this forward. Are you open for a quick call this week?',
    'Appreciate the details. I will coordinate with the team and update you soon.'
  ];

  return generalReplies[Math.floor(Math.random() * generalReplies.length)];
}
