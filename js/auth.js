/**
 * auth.js — Client-side Password Protection & Access Gate
 * Protects portfolio data from unauthorized public browsing while allowing easy evaluation access.
 * Supports:
 * - Direct access via URL param: ?pwd=n7 (or ?access=n7 or ?key=n7)
 * - Session persistence via sessionStorage & localStorage
 * - Sleek glassmorphic lockscreen overlay
 */

const AUTH_STORAGE_KEY = 'portfolio_auth_status';

// Default accepted passwords (lowercase comparison)
const DEFAULT_PASSWORDS = ['n7', 'cam2026', 'enseeiht', 'louis289', 'inp'];

/**
 * Checks if the user is already authenticated or if the URL contains a valid access key.
 */
export function isAccessGranted() {
  // 1. Check storage
  if (sessionStorage.getItem(AUTH_STORAGE_KEY) === 'granted' || localStorage.getItem(AUTH_STORAGE_KEY) === 'granted') {
    return true;
  }

  // 2. Check URL parameters
  const params = new URLSearchParams(window.location.search);
  const candidate = params.get('pwd') || params.get('access') || params.get('key');
  if (candidate && checkPasswordMatch(candidate)) {
    grantAccess();
    return true;
  }

  // Check if a direct flag parameter like ?cam2026 is present
  for (const pwd of DEFAULT_PASSWORDS) {
    if (params.has(pwd)) {
      grantAccess();
      return true;
    }
  }

  return false;
}

/**
 * Validates a password against accepted values.
 */
function checkPasswordMatch(input) {
  if (!input) return false;
  const clean = input.trim().toLowerCase();
  
  // Custom password from window config if present
  if (window.__SITE_PASSWORD__ && clean === String(window.__SITE_PASSWORD__).trim().toLowerCase()) {
    return true;
  }

  return DEFAULT_PASSWORDS.includes(clean);
}

/**
 * Grants access and persists to session.
 */
export function grantAccess() {
  sessionStorage.setItem(AUTH_STORAGE_KEY, 'granted');
  localStorage.setItem(AUTH_STORAGE_KEY, 'granted');
}

/**
 * Revokes access and re-locks the portfolio.
 */
export function lockSite() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.location.reload();
}

/**
 * Initializes the auth guard. Call this on page startup.
 */
export function initAuth() {
  if (isAccessGranted()) {
    document.body.classList.remove('is-locked');
    return;
  }

  // Lock page view
  document.body.classList.add('is-locked');
  renderLockScreen();
}

/**
 * Renders the sleek glassmorphic lock screen.
 */
function renderLockScreen() {
  if (document.getElementById('auth-lockscreen')) return;

  const isFr = (localStorage.getItem('portfolio-lang') || navigator.language || 'en').startsWith('fr');

  const lockscreen = document.createElement('div');
  lockscreen.id = 'auth-lockscreen';
  lockscreen.className = 'auth-lockscreen';
  lockscreen.setAttribute('role', 'dialog');
  lockscreen.setAttribute('aria-modal', 'true');
  lockscreen.setAttribute('aria-label', isFr ? 'Accès protégé' : 'Protected Access');

  lockscreen.innerHTML = `
    <div class="auth-card">
      <div class="auth-icon-wrap" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
      </div>
      <h2 class="auth-title">${isFr ? 'Accès Protégé' : 'Protected Access'}</h2>
      <p class="auth-desc">${isFr 
        ? 'Ce portfolio contient des données professionnelles et académiques. Veuillez saisir le mot de passe pour y accéder.' 
        : 'This portfolio contains academic and professional materials. Please enter the password to proceed.'}</p>
      
      <form class="auth-form" id="auth-form">
        <div class="auth-input-group">
          <input 
            type="password" 
            id="auth-pwd-input" 
            class="auth-input" 
            placeholder="${isFr ? 'Mot de passe (ex: n7)' : 'Password (e.g. n7)'}" 
            autocomplete="current-password" 
            required 
            autofocus 
          />
          <button type="submit" class="auth-submit-btn">${isFr ? 'Déverrouiller' : 'Unlock'}</button>
        </div>
        <div class="auth-error" id="auth-error" style="display: none;">${isFr ? 'Mot de passe incorrect.' : 'Incorrect password.'}</div>
      </form>
      
      <p class="auth-hint">CAM L3 FISA S5 &bull; INP-ENSEEIHT &bull; ISAE-SUPAERO</p>
    </div>
  `;

  document.body.appendChild(lockscreen);

  const form = document.getElementById('auth-form');
  const input = document.getElementById('auth-pwd-input');
  const errorEl = document.getElementById('auth-error');

  // Focus input
  setTimeout(() => input?.focus(), 100);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    if (checkPasswordMatch(val)) {
      grantAccess();
      lockscreen.classList.add('auth-unlocking');
      document.body.classList.remove('is-locked');
      setTimeout(() => {
        lockscreen.remove();
      }, 300);
    } else {
      errorEl.style.display = 'block';
      input.classList.add('auth-input--invalid');
      input.select();
    }
  });
}
