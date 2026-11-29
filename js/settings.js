/**
 * settings.js
 * Centralized handling of URL parameters for settings (theme, lang, a11y)
 */

import { propagateUrlParams } from './nav.js';

export function updateUrlParam(key, value) {
  const url = new URL(window.location);
  url.searchParams.set(key, value);
  window.history.replaceState({}, '', url);
  propagateUrlParams();
}

export function getUrlParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

export async function initSettingsUI() {
  const settingsBtn = document.getElementById('settings-toggle');
  const settingsModal = document.getElementById('settings-modal');
  const closeBtn = document.getElementById('settings-close');
  const saveBtn = document.getElementById('settings-save-btn');

  if (!settingsBtn || !settingsModal) return;

  // Load and apply non-destructive settings configuration
  const config = await applySettingsConfiguration();

  settingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('active');
    syncUI();
  });

  const closeModal = () => {
    settingsModal.classList.remove('active');
  };

  closeBtn?.addEventListener('click', closeModal);
  saveBtn?.addEventListener('click', closeModal);

  document.addEventListener('click', (e) => {
    if (e.target.matches('.settings-backdrop')) {
      closeModal();
    }
  });

  // Wire up the theme selector
  const themeSelector = document.getElementById('theme-selector');
  if (themeSelector) {
    themeSelector.addEventListener('change', (e) => {
      window.dispatchEvent(new CustomEvent('request-theme', { detail: e.target.value }));
      syncUI();
    });
  }

  // Wire up the FX selector
  const fxSelector = document.getElementById('fx-selector');
  if (fxSelector) {
    fxSelector.addEventListener('change', (e) => {
      window.dispatchEvent(new CustomEvent('request-fx', { detail: e.target.value }));
      syncUI();
    });
  }

  document.getElementById('set-lang-en')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('request-lang', { detail: 'en' }));
    syncUI();
  });
  document.getElementById('set-lang-fr')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('request-lang', { detail: 'fr' }));
    syncUI();
  });

  document.getElementById('set-a11y-off')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('request-a11y', { detail: 'false' }));
    syncUI();
  });
  document.getElementById('set-a11y-on')?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('request-a11y', { detail: 'true' }));
    syncUI();
  });

  document.getElementById('btn-lock-site')?.addEventListener('click', async () => {
    const { lockSite } = await import('./auth.js');
    lockSite();
  });
}

/**
 * Loads data/settings-config.json and dynamically filters available choices
 * non-destructively based on user configuration.
 */
async function applySettingsConfiguration() {
  const fallbackConfig = {
    firstVisitOnboarding: true,
    forcedLanguage: "en",
    allowedLanguages: ["en"],
    allowedFx: ["electric", "none"],
    allowedThemes: {
      dark: ["dark-default", "github-dark", "material-dark"],
      light: ["light-default", "solarized-light", "github-light", "sepia", "corporate-blue"]
    },
    showPdfDownload: false,
    showAnalyticsLink: true,
    showSecurityLock: true
  };

  let config = fallbackConfig;
  try {
    const res = await fetch('./data/settings-config.json');
    if (res.ok) {
      const json = await res.json();
      config = { ...fallbackConfig, ...json };
    }
  } catch (err) {
    console.warn('[settings] Could not fetch settings-config.json, using defaults.', err);
  }

  try {
    // 1. Filter Dark Themes (only configured themes, e.g. the 3 with "dark" in the name)
    const themeSelector = document.getElementById('theme-selector');
    if (themeSelector && config.allowedThemes) {
      if (config.allowedThemes.dark) {
        const darkGroup = themeSelector.querySelector('optgroup[label*="Dark"]');
        if (darkGroup) {
          Array.from(darkGroup.querySelectorAll('option')).forEach(opt => {
            if (!config.allowedThemes.dark.includes(opt.value)) {
              opt.remove();
            }
          });
        }
      }
      // Filter Light Themes (only configured themes, e.g. 1st, 2nd, 3rd, 4th and 6th)
      if (config.allowedThemes.light) {
        const lightGroup = themeSelector.querySelector('optgroup[label*="Light"]');
        if (lightGroup) {
          Array.from(lightGroup.querySelectorAll('option')).forEach(opt => {
            if (!config.allowedThemes.light.includes(opt.value)) {
              opt.remove();
            }
          });
        }
      }
    }

    // 2. Filter Background FX (e.g. only "clean" / none and "electric")
    const fxSelector = document.getElementById('fx-selector');
    if (fxSelector && config.allowedFx) {
      Array.from(fxSelector.querySelectorAll('option')).forEach(opt => {
        if (!config.allowedFx.includes(opt.value)) {
          opt.remove();
        }
      });
    }

    // 3. Languages: hide disallowed languages (e.g. French if English is strictly forced)
    const frBtn = document.getElementById('set-lang-fr');
    if (frBtn) {
      if (config.allowedLanguages && !config.allowedLanguages.includes('fr')) {
        frBtn.style.display = 'none';
      } else {
        frBtn.style.display = '';
      }
    }

    // 4. Download PDF option
    const downloadBtn = document.getElementById('btn-download-pdf');
    if (downloadBtn) {
      const downloadGroup = downloadBtn.closest('.settings-group');
      if (downloadGroup) {
        downloadGroup.style.display = config.showPdfDownload ? '' : 'none';
      }
    }
  } catch (domErr) {
    console.error('[settings] Error filtering settings options:', domErr);
  }

  // 5. First-connection onboarding prompt
  const ONBOARDING_KEY = 'portfolio_first_connection_completed';
  if (config.firstVisitOnboarding && !localStorage.getItem(ONBOARDING_KEY)) {
    const banner = document.getElementById('settings-onboarding-banner');
    if (banner) banner.style.display = 'block';

    const triggerOnboardingModal = () => {
      if (!document.body.classList.contains('is-locked')) {
        const modal = document.getElementById('settings-modal');
        if (modal) {
          modal.classList.add('active');
          syncUI();
        }
      }
    };

    // Open promptly once page loaded (if not locked)
    setTimeout(triggerOnboardingModal, 500);

    // Or open when user successfully enters password
    window.addEventListener('auth-granted', () => {
      setTimeout(triggerOnboardingModal, 400);
    }, { once: true });

    // Mark onboarding as completed once dismissed
    const markOnboardingDone = () => {
      localStorage.setItem(ONBOARDING_KEY, 'true');
      if (banner) banner.style.display = 'none';
    };

    document.getElementById('settings-close')?.addEventListener('click', markOnboardingDone);
    document.getElementById('settings-save-btn')?.addEventListener('click', markOnboardingDone);
    document.addEventListener('click', (e) => {
      if (e.target.matches('.settings-backdrop')) {
        markOnboardingDone();
      }
    });
  }

  return config;
}

function syncUI() {
  const params = new URLSearchParams(window.location.search);
  const theme = params.get('theme') || document.documentElement.getAttribute('data-theme') || 'dark-default';
  const fx = params.get('fx') || 'electric';
  const lang = params.get('lang') || document.documentElement.lang || 'en';
  const a11y = params.get('a11y') || 'false';

  document.querySelectorAll('.settings-btn').forEach(btn => {
    if (btn.tagName !== 'SELECT') btn.classList.remove('active');
  });
  
  const themeSelector = document.getElementById('theme-selector');
  if (themeSelector) themeSelector.value = theme;
  
  const fxSelector = document.getElementById('fx-selector');
  if (fxSelector) fxSelector.value = fx;

  document.getElementById(`set-lang-${lang}`)?.classList.add('active');
  document.getElementById(`set-a11y-${a11y === 'true' ? 'on' : 'off'}`)?.classList.add('active');
}
