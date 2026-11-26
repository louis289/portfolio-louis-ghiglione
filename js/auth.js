/**
 * auth.js — Multi-Password Authentication & Identification System
 * Manages access levels for different recruiters and evaluators.
 * Tracks who unlocked the site to feed the analytics system.
 */

const AUTH_STORAGE_KEY = 'portfolio_auth_status';
const USER_STORAGE_KEY = 'portfolio_auth_user';

// Predefined password profiles
export const PASSWORD_PROFILES = {
  'tthhygqb': {
    id: 'recruiter_tthhygqb',
    code: 'TtHhygQB',
    label: 'Recruteur Entreprise (TtHhygQB)',
    role: 'recruiter',
    company: 'Entreprise Ciblée'
  },
  'n7cam2026/l': {
    id: 'evaluator_n7cam',
    code: 'N7cam2026/l',
    label: 'Évaluateur CAM FISA S5 (N7cam2026/l)',
    role: 'evaluator',
    company: 'INP-ENSEEIHT'
  },
  'n7': {
    id: 'student_n7',
    code: 'n7',
    label: 'Accès Standard N7',
    role: 'student',
    company: 'INP-ENSEEIHT'
  },
  'cam2026': {
    id: 'evaluator_cam',
    code: 'cam2026',
    label: 'Évaluateur CAM (Général)',
    role: 'evaluator',
    company: 'INP-ENSEEIHT'
  },
  'enseeiht': {
    id: 'guest_enseeiht',
    code: 'enseeiht',
    label: 'Invité ENSEEIHT',
    role: 'guest',
    company: 'INP-ENSEEIHT'
  }
};

/**
 * Returns the currently active profile or null.
 */
export function getCurrentAuthUser() {
  try {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY) || localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Validates a password and returns the matching profile if valid.
 */
export function matchPasswordProfile(input) {
  if (!input) return null;
  const clean = input.trim();
  const lower = clean.toLowerCase();

  // 1. Direct profile match
  if (PASSWORD_PROFILES[lower]) {
    return PASSWORD_PROFILES[lower];
  }

  // 2. Custom password match if configured on window
  if (window.__SITE_PASSWORD__ && lower === String(window.__SITE_PASSWORD__).trim().toLowerCase()) {
    return {
      id: 'custom_' + lower,
      code: clean,
      label: 'Accès Personnalisé (' + clean + ')',
      role: 'guest',
      company: 'Visiteur'
    };
  }

  return null;
}

/**
 * Grants access and stores user profile.
 */
export function grantAccess(profile) {
  const user = profile || {
    id: 'guest_default',
    code: 'default',
    label: 'Visiteur Autorisé',
    role: 'guest',
    company: 'Inconnu'
  };

  const payload = {
    ...user,
    loginTime: new Date().toISOString()
  };

  sessionStorage.setItem(AUTH_STORAGE_KEY, 'granted');
  localStorage.setItem(AUTH_STORAGE_KEY, 'granted');
  sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload));
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload));

  // Trigger custom event for analytics tracker
  window.dispatchEvent(new CustomEvent('auth-granted', { detail: payload }));
}

/**
 * Revokes access and re-locks the portfolio.
 */
export function lockSite() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  window.location.reload();
}

/**
 * Checks if the user is already authenticated or if URL contains a valid access key.
 */
export function isAccessGranted() {
  // 1. Check URL parameters first (allows switching profile via ?pwd=...)
  const params = new URLSearchParams(window.location.search);
  const candidate = params.get('pwd') || params.get('access') || params.get('key');
  if (candidate) {
    const profile = matchPasswordProfile(candidate);
    if (profile) {
      grantAccess(profile);
      return true;
    }
  }

  // Check direct flags in URL e.g. ?TtHhygQB or ?N7cam2026/l
  for (const [key, profile] of Object.entries(PASSWORD_PROFILES)) {
    if (params.has(profile.code) || params.has(key)) {
      grantAccess(profile);
      return true;
    }
  }

  // 2. Check storage
  if (sessionStorage.getItem(AUTH_STORAGE_KEY) === 'granted' || localStorage.getItem(AUTH_STORAGE_KEY) === 'granted') {
    return true;
  }

  return false;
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
        ? 'Ce portfolio contient des données professionnelles et académiques. Veuillez saisir le mot de passe qui vous a été transmis.' 
        : 'This portfolio contains academic and professional materials. Please enter your provided access key.'}</p>
      
      <form class="auth-form" id="auth-form">
        <div class="auth-input-group">
          <input 
            type="password" 
            id="auth-pwd-input" 
            class="auth-input" 
            placeholder="${isFr ? 'Mot de passe d\'accès...' : 'Access code...'}" 
            autocomplete="current-password" 
            required 
            autofocus 
          />
          <button type="submit" class="auth-submit-btn">${isFr ? 'Déverrouiller' : 'Unlock'}</button>
        </div>
        <div class="auth-error" id="auth-error" style="display: none;">${isFr ? 'Mot de passe non reconnu.' : 'Unrecognized access code.'}</div>
      </form>
      
      <p class="auth-hint">CAM L3 FISA S5 &bull; INP-ENSEEIHT &bull; ISAE-SUPAERO</p>
    </div>
  `;

  document.body.appendChild(lockscreen);

  const form = document.getElementById('auth-form');
  const input = document.getElementById('auth-pwd-input');
  const errorEl = document.getElementById('auth-error');

  setTimeout(() => input?.focus(), 100);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    const profile = matchPasswordProfile(val);
    if (profile) {
      grantAccess(profile);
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
