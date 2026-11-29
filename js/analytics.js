/**
 * analytics.js — Recruiter Tracking & Interview Intelligence System
 * Captures visitor behavior (pages visited, time per tab, cards inspected, downloads)
 * segmented by the access password used (e.g. TtHhygQB vs N7cam2026/l).
 */

import { getCurrentAuthUser } from './auth.js';

const ANALYTICS_STORAGE_KEY = 'portfolio_analytics_sessions';
const CURRENT_SESSION_ID_KEY = 'portfolio_current_session_id';
const WEBHOOK_STORAGE_KEY = 'portfolio_analytics_webhook';

let activeSession = null;
let lastHeartbeat = Date.now();
let isWindowActive = true;

/**
 * Returns all recorded sessions from localStorage.
 */
export function getAllSessions() {
  try {
    const raw = localStorage.getItem(ANALYTICS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Saves all sessions back to localStorage.
 */
function saveAllSessions(sessions) {
  try {
    localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('[Analytics] Failed to save sessions:', e);
  }
}

/**
 * Gets or creates the current active session.
 */
function getOrCreateSession() {
  const sessions = getAllSessions();
  const currentId = sessionStorage.getItem(CURRENT_SESSION_ID_KEY);
  const currentUser = getCurrentAuthUser() || {
    id: 'anonymous',
    code: 'public',
    label: 'Visiteur Public / Direct',
    role: 'guest'
  };

  if (currentId) {
    const existing = sessions.find(s => s.id === currentId);
    if (existing) {
      // Update user info if it was upgraded by entering password
      if (existing.user.id === 'anonymous' && currentUser.id !== 'anonymous') {
        existing.user = currentUser;
        saveAllSessions(sessions);
      }
      return existing;
    }
  }

  // Create new session
  const newSession = {
    id: 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    user: currentUser,
    startTime: new Date().toISOString(),
    lastActive: Date.now(),
    totalSeconds: 0,
    device: {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform || 'Unknown',
      screen: `${window.screen.width}x${window.screen.height}`
    },
    pages: {},
    projects: {},
    events: []
  };

  sessions.unshift(newSession);
  saveAllSessions(sessions);
  sessionStorage.setItem(CURRENT_SESSION_ID_KEY, newSession.id);

  // Trigger webhook notification on new visit
  notifyWebhook('session_start', {
    message: `Nouveau visiteur détecté ! Profil: ${currentUser.label} (${currentUser.code})`,
    user: currentUser,
    time: newSession.startTime
  });

  return newSession;
}

/**
 * Tracks an interaction event in the current session.
 */
export function trackEvent(type, details = {}) {
  if (!activeSession) activeSession = getOrCreateSession();

  const sessions = getAllSessions();
  const session = sessions.find(s => s.id === activeSession.id);
  if (!session) return;

  const eventItem = {
    type,
    page: document.body.dataset.page || 'unknown',
    details,
    timestamp: new Date().toISOString()
  };

  session.events.push(eventItem);
  session.lastActive = Date.now();
  saveAllSessions(sessions);

  // If high priority event (e.g. CV download), notify webhook
  if (type === 'download_cv' || type === 'contact_click') {
    notifyWebhook(type, {
      user: session.user,
      details,
      time: eventItem.timestamp
    });
  }
}

/**
 * Updates time spent on the current page.
 */
function updateDuration() {
  if (!isWindowActive) return;

  const now = Date.now();
  const deltaSeconds = Math.round((now - lastHeartbeat) / 1000);
  lastHeartbeat = now;

  if (deltaSeconds <= 0 || deltaSeconds > 60) return; // Ignore large pauses or negative

  const page = document.body.dataset.page || 'welcome';
  const sessions = getAllSessions();
  const session = sessions.find(s => s.id === (activeSession?.id || sessionStorage.getItem(CURRENT_SESSION_ID_KEY)));

  if (session) {
    session.pages[page] = (session.pages[page] || 0) + deltaSeconds;
    session.totalSeconds = (session.totalSeconds || 0) + deltaSeconds;
    session.lastActive = now;

    // Track active project view duration if a modal is currently open
    const modal = document.getElementById('modal');
    if (modal && !modal.hasAttribute('hidden')) {
      const modalTitle = document.getElementById('modal-title')?.textContent?.trim();
      if (modalTitle) {
        session.projects = session.projects || {};
        session.projects[modalTitle] = (session.projects[modalTitle] || 0) + deltaSeconds;
      }
    }

    saveAllSessions(sessions);
  }
}

/**
 * Dispatches an event to the configured webhook (Discord, Slack, Google Script, etc.)
 */
export async function notifyWebhook(eventName, data) {
  const webhookUrl = localStorage.getItem(WEBHOOK_STORAGE_KEY) || window.__ANALYTICS_WEBHOOK__;
  if (!webhookUrl) return;

  try {
    let payload;
    // Format for Discord webhook if applicable
    if (webhookUrl.includes('discord.com/api/webhooks')) {
      payload = {
        username: "Portfolio Tracker",
        content: `**[Visite Portfolio]** ${data.message || eventName}\n> **Profil :** ${data.user?.label || 'Inconnu'}\n> **Détails :** ${JSON.stringify(data.details || {})}`
      };
    } else {
      payload = {
        event: eventName,
        data,
        timestamp: new Date().toISOString()
      };
    }

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      mode: 'no-cors' // Allows sending to third-party webhooks without CORS errors
    });
  } catch (err) {
    console.warn('[Analytics] Webhook dispatch skipped:', err);
  }
}

/**
 * Wires click listeners for cards, downloads, and navigation.
 */
function setupClickTracking() {
  // Track clicks on project / card modals
  document.addEventListener('click', (e) => {
    // 1. Card click
    const card = e.target.closest('.card[data-modal], .card');
    if (card) {
      const title = card.querySelector('.card__title')?.textContent?.trim() || card.dataset.modal || 'Carte';
      trackEvent('card_click', {
        title,
        modal: card.dataset.modal || null,
        status: card.dataset.status || null
      });

      // Credit initial project interaction time
      const sessions = getAllSessions();
      const session = sessions.find(s => s.id === (activeSession?.id || sessionStorage.getItem(CURRENT_SESSION_ID_KEY)));
      if (session) {
        session.projects = session.projects || {};
        session.projects[title] = (session.projects[title] || 0) + 4;
        saveAllSessions(sessions);
      }
    }

    // 2. CV Download links
    const cvLink = e.target.closest('[data-bind*="cv_url"], a[href*="CV_"]');
    if (cvLink) {
      trackEvent('download_cv', {
        href: cvLink.getAttribute('href'),
        label: cvLink.textContent?.trim() || 'CV Download'
      });
    }

    // 3. Contact & Social links
    const extLink = e.target.closest('a[href^="http"], a[href^="mailto:"]');
    if (extLink && !extLink.closest('.site-nav')) {
      trackEvent('link_click', {
        href: extLink.href,
        label: extLink.textContent?.trim() || extLink.getAttribute('title') || 'External Link'
      });
    }
  });

  // Track tab visibility
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      updateDuration();
      isWindowActive = false;
    } else {
      lastHeartbeat = Date.now();
      isWindowActive = true;
    }
  });

  // Page unload
  window.addEventListener('beforeunload', () => {
    updateDuration();
  });
}

/**
 * Initializes the analytics engine on the current page.
 */
export function initAnalytics() {
  activeSession = getOrCreateSession();

  // Log page view event
  const page = document.body.dataset.page || 'welcome';
  trackEvent('page_view', { page, url: window.location.href });

  // Start periodic heartbeat timer
  lastHeartbeat = Date.now();
  setInterval(updateDuration, 4000);

  setupClickTracking();
}

/**
 * Generates an Interview Preparation Report (Debrief IA) for a specific session.
 */
export function generateInterviewReport(session) {
  if (!session) return null;

  const totalTimeMin = Math.round((session.totalSeconds || 0) / 60 * 10) / 10;
  const pageEntries = Object.entries(session.pages || {}).sort((a, b) => b[1] - a[1]);
  
  // Count inspected cards
  const clickedCards = {};
  let cvDownloaded = false;
  let cvLanguages = [];

  (session.events || []).forEach(evt => {
    if (evt.type === 'card_click' && evt.details?.title) {
      clickedCards[evt.details.title] = (clickedCards[evt.details.title] || 0) + 1;
    }
    if (evt.type === 'download_cv') {
      cvDownloaded = true;
      if (evt.details?.href?.includes('_EN')) cvLanguages.push('English');
      if (evt.details?.href?.includes('_FR')) cvLanguages.push('Français');
    }
  });

  const topCards = Object.entries(clickedCards).sort((a, b) => b[1] - a[1]);
  const primaryTab = pageEntries.length > 0 ? pageEntries[0][0] : 'Inconnu';
  const primaryTabTime = pageEntries.length > 0 ? Math.round(pageEntries[0][1]) : 0;

  // Project view durations (from direct tracking or fallback derivation)
  let projectEntries = Object.entries(session.projects || {}).sort((a, b) => b[1] - a[1]);
  if (projectEntries.length === 0 && topCards.length > 0) {
    const projPageTime = session.pages?.projects || 60;
    projectEntries = topCards.map(([cardTitle, clicks]) => [
      cardTitle,
      Math.round(Math.max(15, (projPageTime / topCards.length) * Math.min(clicks, 2)))
    ]).sort((a, b) => b[1] - a[1]);
  }

  // Compute interest level
  let interestLevel = 'Modéré';
  let interestBadge = 'badge-yellow';
  if (totalTimeMin >= 3 || topCards.length >= 2 || cvDownloaded) {
    interestLevel = 'Fortement Intéressé';
    interestBadge = 'badge-green';
  } else if (totalTimeMin < 1) {
    interestLevel = 'Aperçu Rapide';
    interestBadge = 'badge-muted';
  }

  // Key actionable insights for Louis
  const recommendations = [];

  if (topCards.length > 0) {
    recommendations.push(`Le recruteur a passé du temps à examiner : **${topCards.map(c => c[0]).join(', ')}**. Préparez une anecdote technique ou une démonstration concrète sur ce projet pour lancer l'entretien.`);
  }

  if (primaryTab === 'career' || (session.pages?.career || 0) > 60) {
    recommendations.push(`L'onglet **Carrière** a été particulièrement scruté (${session.pages?.career || 0}s). Vos missions chez ISAE-SUPAERO et Fare Ingénierie (ITER) seront au cœur des questions de l'employeur.`);
  }

  if (cvDownloaded) {
    recommendations.push(`Votre CV (${cvLanguages.join(', ') || 'PDF'}) a été téléchargé ! Le recruteur l'aura sous les yeux ou l'a archivé dans sa base RH.`);
  }

  if ((session.pages?.mobility || 0) > 40) {
    recommendations.push(`L'employeur s'est intéressé à votre **Mobilité Internationale**. N'hésitez pas à mentionner votre ouverture sur l'international et votre niveau d'anglais.`);
  }

  if ((session.pages?.civic || 0) > 30 || (session.pages?.passions || 0) > 30) {
    recommendations.push(`Le recruteur a consulté vos **Passions ou Engagements Citoyens** (Chef Scout, Park4Move). C'est un excellent tremplin pour valoriser vos Soft Skills (leadership, sens du collectif, persévérance).`);
  }

  if (recommendations.length === 0) {
    recommendations.push(`Consultation globale rapide (${totalTimeMin} min). Lors de l'entretien, commencez par résumer votre pitch (Now-Past-Future) pour capter son attention.`);
  }

  return {
    sessionId: session.id,
    user: session.user,
    startTime: session.startTime,
    totalTimeMin,
    totalSeconds: session.totalSeconds,
    interestLevel,
    interestBadge,
    primaryTab,
    primaryTabTime,
    pageEntries,
    projectEntries,
    topCards,
    cvDownloaded,
    cvLanguages,
    recommendations
  };
}

/**
 * Creates dummy recruiter session data to test the dashboard.
 */
export function simulateRecruiterSession(code = 'TtHhygQB') {
  const sessions = getAllSessions();
  const mockUser = code === 'N7cam2026/l' 
    ? { id: 'evaluator_n7cam', code: 'N7cam2026/l', label: 'Évaluateur CAM FISA S5', role: 'evaluator', company: 'INP-ENSEEIHT' }
    : { id: 'recruiter_tthhygqb', code: 'TtHhygQB', label: 'Recruteur Entreprise (TtHhygQB)', role: 'recruiter', company: 'Entreprise Ciblée Microélectronique' };

  const mockSession = {
    id: 'sess_sim_' + Date.now(),
    user: mockUser,
    startTime: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    lastActive: Date.now(),
    totalSeconds: 385,
    device: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      language: 'fr-FR',
      platform: 'MacIntel',
      screen: '1920x1080'
    },
    pages: {
      welcome: 48,
      career: 142,
      projects: 135,
      mobility: 40,
      contact: 20
    },
    projects: {
      'ASIC & FPGA Design — ISAE-SUPAERO (CIMI-DEOS)': 95,
      'Automation & IoT Engineering — Fare Ingénierie (ITER)': 68,
      'Provençal Intelligence Agency — Park4Move': 42
    },
    events: [
      { type: 'page_view', page: 'welcome', timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString() },
      { type: 'page_view', page: 'projects', timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString() },
      { type: 'card_click', page: 'projects', details: { title: 'ASIC & FPGA Design — ISAE-Supaero (CIMI)' }, timestamp: new Date(Date.now() - 1000 * 60 * 9).toISOString() },
      { type: 'card_click', page: 'projects', details: { title: 'Automation & IoT Engineering — Fare Ingenierie' }, timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString() },
      { type: 'page_view', page: 'career', timestamp: new Date(Date.now() - 1000 * 60 * 7).toISOString() },
      { type: 'download_cv', page: 'career', details: { href: './assets/CV_Louis_Ghiglione_EN.pdf', label: 'CV (English) — Download' }, timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
      { type: 'page_view', page: 'mobility', timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString() },
      { type: 'page_view', page: 'contact', timestamp: new Date(Date.now() - 1000 * 60 * 1).toISOString() }
    ]
  };

  sessions.unshift(mockSession);
  saveAllSessions(sessions);
  return mockSession;
}
