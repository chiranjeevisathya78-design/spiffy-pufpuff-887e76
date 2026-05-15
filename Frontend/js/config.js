// ============================================
// CAREERSPHERE — FRONTEND CONFIG
// ============================================

(function initCareerSphereConfig() {
  const origin = window.location.origin;
  const isFileProtocol = window.location.protocol === 'file:';
  const isLocalFrontend =
    isFileProtocol ||
    origin.includes('localhost') ||
    origin.includes('127.0.0.1');

  // If frontend runs on localhost:3000/5500/etc, backend defaults to :5000.
  // If frontend and backend are served from same origin, this remains same-origin.
  const defaultBase = isLocalFrontend
    ? 'http://localhost:5000'
    : origin;

  window.CS_CONFIG = {
    API_BASE: defaultBase
  };

  window.csApiUrl = function csApiUrl(path) {
    const base = window.CS_CONFIG.API_BASE.replace(/\/$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${cleanPath}`;
  };
})();
