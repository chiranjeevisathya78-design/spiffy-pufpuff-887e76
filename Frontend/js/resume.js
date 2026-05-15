// Resume page functionality
let uploadedResumeFile = null;
const RESUME_STATS_KEY = 'cs-resume-stats';
const DEFAULT_STATS = {
  views: 0,
  downloads: 0,
  applications: 0,
  uploads: 0,
  previews: 0,
  shares: 0
};

document.addEventListener('DOMContentLoaded', function() {
  initResumePage();
});

function initResumePage() {
  // Load user profile data (fallback to defaults when not signed in)
  loadUserProfile();
  renderStats();

  // Initialize resume functionality
  initResumeDropZone();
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

function loadUserProfile() {
  const user = getCurrentUser();
  if (!user) {
    document.getElementById('profileName').textContent = 'Guest User';
    document.getElementById('profileTitle').textContent = 'Add your professional headline';
    document.getElementById('profileLocation').textContent = 'Add your location';
    document.getElementById('profileAvatar').textContent = 'G';
    return;
  }

  // Update profile info
  document.getElementById('profileName').textContent = user.name || 'Your Name';
  document.getElementById('profileTitle').textContent = user.title || 'Your Title';
  document.getElementById('profileLocation').textContent = user.location || 'Your Location';

  // Update avatar
  const avatar = document.getElementById('profileAvatar');
  if (user.avatar) {
    avatar.style.backgroundImage = `url(${user.avatar})`;
    avatar.style.backgroundSize = 'cover';
    avatar.textContent = '';
  } else {
    avatar.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';
  }

  // Load resume if exists
  if (user.resumeUrl) {
    const serverName = user.resumeUrl.split('/').pop() || 'Uploaded Resume';
    uploadedResumeFile = {
      name: serverName,
      size: 0,
      type: 'application/pdf',
      url: null,
      serverUrl: user.resumeUrl
    };
    showResumePreview(serverName);
  }
}

function initResumeDropZone() {
  const dropZone = document.getElementById('resumeDrop');
  if (!dropZone) return;

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, highlight, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, unhighlight, false);
  });

  function highlight(e) {
    dropZone.classList.add('dragover');
  }

  function unhighlight(e) {
    dropZone.classList.remove('dragover');
  }

  dropZone.addEventListener('drop', handleResumeDrop, false);
}

function handleResumeDrop(e) {
  const dt = e.dataTransfer;
  const files = dt.files;

  if (files.length > 0) {
    processResumeFile(files[0]);
  }
}

function uploadResume(input) {
  const file = input.files[0];
  if (file) {
    processResumeFile(file);
  }
}

function processResumeFile(file) {
  // Validate file type
  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (!allowedTypes.includes(file.type)) {
    showToast('Invalid file type', 'Please upload a PDF, DOC, or DOCX file', 'error');
    return;
  }

  // Validate file size (5MB)
  if (file.size > 5 * 1024 * 1024) {
    showToast('File too large', 'Maximum file size is 5MB', 'error');
    return;
  }

  // Show loading state
  const dropZone = document.getElementById('resumeDrop');
  dropZone.innerHTML = `
    <p style="font-size:1.5rem;margin-bottom:8px">⏳</p>
    <p style="font-weight:600;color:var(--text-primary)">Uploading...</p>
    <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">${file.name}</p>
  `;

  const applyUploadedState = (resumePath) => {
    // Keep a local preview URL for this browser session
    if (uploadedResumeFile && uploadedResumeFile.url) {
      URL.revokeObjectURL(uploadedResumeFile.url);
    }
    const previewUrl = URL.createObjectURL(file);
    uploadedResumeFile = {
      name: file.name,
      size: file.size,
      type: file.type,
      url: previewUrl,
      serverUrl: resumePath || null
    };

    // Update UI to show uploaded file
    dropZone.innerHTML = `
      <p style="font-size:1.5rem;margin-bottom:8px">✅</p>
      <p style="font-weight:600;color:var(--text-primary)">${file.name}</p>
      <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">${(file.size/1024).toFixed(0)} KB · Click to replace</p>
    `;

    // Show resume preview
    showResumePreview(file.name, file.size);
    incrementStat('uploads');

    // Save to user data
    const user = getCurrentUser();
    if (user) {
      user.resumeUrl = resumePath || file.name;
      localStorage.setItem('cs-user', JSON.stringify(user));
    }

    showToast('Resume Uploaded!', `${file.name} saved successfully`, 'success');
  };

  const token = getToken?.();
  if (!token) {
    setTimeout(() => applyUploadedState(null), 700);
    return;
  }

  const formData = new FormData();
  formData.append('resume', file);

  fetch(buildApiUrl('/api/users/resume'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Resume upload failed');
      }
      return data;
    })
    .then((data) => {
      applyUploadedState(data.resumeUrl || null);
    })
    .catch((err) => {
      // Graceful fallback for demo/local mode
      setTimeout(() => applyUploadedState(null), 500);
      showToast('Server sync skipped', err.message || 'Saved locally for this session', 'info');
    });
}

function showResumePreview(fileName, fileSize) {
  const preview = document.getElementById('resumePreview');
  const fileNameEl = document.getElementById('resumeFileName');
  const fileSizeEl = document.getElementById('resumeFileSize');

  if (fileName) {
    fileNameEl.textContent = fileName;
    fileSizeEl.textContent = fileSize ? `${(fileSize/1024).toFixed(0)} KB` : '-';
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }
}

function downloadResume() {
  if (!hasResume()) {
    showToast('No resume found', 'Please upload a resume first', 'error');
    return;
  }

  showToast('Downloading...', 'Your resume is being prepared', 'info');
  setTimeout(() => {
    if (uploadedResumeFile?.serverUrl) {
      window.open(buildApiUrl(uploadedResumeFile.serverUrl), '_blank', 'noopener,noreferrer');
    } else if (uploadedResumeFile?.url) {
      window.open(uploadedResumeFile.url, '_blank', 'noopener,noreferrer');
    }
    incrementStat('downloads');
    showToast('Ready!', 'Resume downloaded successfully', 'success');
  }, 1500);
}

function shareResume() {
  if (!hasResume()) {
    showToast('No resume found', 'Please upload a resume first', 'error');
    return;
  }

  const user = getCurrentUser() || { id: 'guest-user', name: 'Guest User' };

  // Generate shareable link (in real app, this would be a real URL)
  const shareUrl = `${window.location.origin}/shared-resume/${user.id}`;

  if (navigator.share) {
    navigator.share({
      title: `${user.name}'s Resume`,
      text: `Check out ${user.name}'s resume`,
      url: shareUrl
    });
    incrementStat('shares');
    incrementStat('applications');
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(shareUrl).then(() => {
      incrementStat('shares');
      incrementStat('applications');
      showToast('Link copied!', 'Resume share link copied to clipboard', 'success');
    });
  }
}

function previewResume() {
  if (!hasResume()) {
    showToast('Preview unavailable', 'Please upload a resume to preview it', 'error');
    return;
  }

  // Browser-native preview in a new tab
  if (uploadedResumeFile?.serverUrl) {
    window.open(buildApiUrl(uploadedResumeFile.serverUrl), '_blank', 'noopener,noreferrer');
  } else if (uploadedResumeFile?.url) {
    window.open(uploadedResumeFile.url, '_blank', 'noopener,noreferrer');
  } else {
    showToast('Preview unavailable', 'Please upload a resume in this session', 'error');
    return;
  }

  incrementStat('previews');
  incrementStat('views');
  showToast('Preview opened', `${uploadedResumeFile?.name || 'Resume'}`, 'success');
}

function deleteResume() {
  if (!confirm('Are you sure you want to delete your resume?')) {
    return;
  }

  const user = getCurrentUser();
  if (user) {
    delete user.resumeUrl;
    localStorage.setItem('cs-user', JSON.stringify(user));
  }

  if (uploadedResumeFile && uploadedResumeFile.url) {
    URL.revokeObjectURL(uploadedResumeFile.url);
  }
  uploadedResumeFile = null;

  // Reset UI
  const dropZone = document.getElementById('resumeDrop');
  dropZone.innerHTML = `
    <p style="font-size:1.5rem;margin-bottom:8px">📄</p>
    <p style="font-weight:600;color:var(--text-primary)">Upload Your Resume</p>
    <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">Drag & drop or click to browse (PDF, DOC, DOCX up to 5MB)</p>
  `;

  document.getElementById('resumePreview').style.display = 'none';

  showToast('Resume deleted', 'Your resume has been removed', 'success');
}

function generateResume() {
  showToast('Coming Soon', 'AI resume generation feature is under development', 'info');
}

function improveResume() {
  showToast('Coming Soon', 'Resume improvement suggestions coming soon', 'info');
}

function getFeedback() {
  showToast('Coming Soon', 'Resume feedback feature coming soon', 'info');
}

function hasResume() {
  const user = getCurrentUser();
  return !!((user && user.resumeUrl) || (uploadedResumeFile && uploadedResumeFile.url));
}

function getStats() {
  try {
    const raw = localStorage.getItem(RESUME_STATS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return { ...DEFAULT_STATS, ...parsed };
  } catch (e) {
    return { ...DEFAULT_STATS };
  }
}

function saveStats(stats) {
  localStorage.setItem(RESUME_STATS_KEY, JSON.stringify(stats));
}

function incrementStat(key) {
  const stats = getStats();
  stats[key] = (stats[key] || 0) + 1;
  saveStats(stats);
  renderStats();
}

function renderStats() {
  const stats = getStats();

  setText('viewsCount', stats.views);
  setText('downloadsCount', stats.downloads);
  setText('applicationsCount', stats.applications);

  setText('uploadsCount', stats.uploads);
  setText('previewsCount', stats.previews);
  setText('sharesCount', stats.shares);
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

// Toast notification function (reuse from other pages)
function showToast(title, message, type = 'info') {
  if (window.showToast && window.showToast !== showToast) {
    window.showToast(title, message, type);
    return;
  }

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;

  // Add to page
  document.body.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.remove();
    }
  }, 5000);
}
