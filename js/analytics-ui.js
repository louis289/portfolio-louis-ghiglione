/**
 * analytics-ui.js — UI Controller for analytics.html dashboard
 * Handles report generation, session rendering, metrics aggregation, and simulation.
 */

import { getAllSessions, generateInterviewReport, simulateRecruiterSession, notifyWebhook } from './analytics.js';

const WEBHOOK_STORAGE_KEY = 'portfolio_analytics_webhook';
const ADMIN_PASSCODES = ['louis289', 'TtHhygQB', 'n7admin'];

document.addEventListener('DOMContentLoaded', () => {
  // Secret admin gate — prevents external visitors/students from viewing recruiter analytics
  const params = new URLSearchParams(window.location.search);
  const keyParam = params.get('admin') || params.get('key');
  
  if (keyParam && ADMIN_PASSCODES.includes(keyParam)) {
    sessionStorage.setItem('portfolio_admin_auth', 'granted');
  }

  if (sessionStorage.getItem('portfolio_admin_auth') !== 'granted') {
    const inputKey = prompt("Tableau de Bord Privé Louis Ghiglione\nVeuillez saisir votre clé administrateur (ex: louis289) :");
    if (inputKey && ADMIN_PASSCODES.includes(inputKey.trim())) {
      sessionStorage.setItem('portfolio_admin_auth', 'granted');
    } else {
      alert("Accès non autorisé.");
      window.location.href = './index.html';
      return;
    }
  }

  renderMetrics();
  populateSessionSelect();
  renderSessionsList('all');
  initWebhookUI();

  // Wire up event listeners
  document.getElementById('btn-generate-report')?.addEventListener('click', handleGenerateReport);
  
  document.getElementById('btn-simulate-recruiter')?.addEventListener('click', () => {
    simulateRecruiterSession('TtHhygQB');
    renderMetrics();
    populateSessionSelect();
    renderSessionsList(document.getElementById('filter-profile-select')?.value || 'all');
    alert('Visite recruteur simulée avec succès ! Vous pouvez maintenant générer le rapport.');
  });

  document.getElementById('filter-profile-select')?.addEventListener('change', (e) => {
    renderSessionsList(e.target.value);
  });

  document.getElementById('btn-clear-analytics')?.addEventListener('click', () => {
    if (confirm('Voulez-vous vraiment effacer tout l\'historique des sessions ?')) {
      localStorage.removeItem('portfolio_analytics_sessions');
      renderMetrics();
      populateSessionSelect();
      renderSessionsList('all');
      document.getElementById('report-container').style.display = 'none';
    }
  });
});

/**
 * Computes and displays high-level metric counters.
 */
function renderMetrics() {
  const sessions = getAllSessions();
  
  let totalSessions = sessions.length;
  let recruiterSessions = 0;
  let evaluatorSessions = 0;
  let cvDownloads = 0;

  sessions.forEach(s => {
    const code = s.user?.code || '';
    if (code === 'TtHhygQB') recruiterSessions++;
    if (code === 'N7cam2026/l' || code === 'cam2026') evaluatorSessions++;
    
    (s.events || []).forEach(evt => {
      if (evt.type === 'download_cv') cvDownloads++;
    });
  });

  document.getElementById('val-total-sessions').textContent = totalSessions;
  document.getElementById('val-recruiter-sessions').textContent = recruiterSessions;
  document.getElementById('val-evaluator-sessions').textContent = evaluatorSessions;
  document.getElementById('val-cv-downloads').textContent = cvDownloads;
}

/**
 * Populates the session selector for report generation.
 */
function populateSessionSelect() {
  const select = document.getElementById('report-session-select');
  if (!select) return;

  const sessions = getAllSessions();
  select.innerHTML = '<option value="">Sélectionnez une session...</option>';

  sessions.forEach(s => {
    const dateStr = new Date(s.startTime).toLocaleString('fr-FR', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const label = `${s.user?.label || 'Visiteur'} (${dateStr}) — ${Math.round((s.totalSeconds || 0)/60 * 10)/10} min`;
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = label;
    select.appendChild(opt);
  });
}

/**
 * Handles the generation of the interview report card.
 */
function handleGenerateReport() {
  const select = document.getElementById('report-session-select');
  const sessionId = select?.value;
  const container = document.getElementById('report-container');
  if (!container) return;

  const sessions = getAllSessions();
  const session = sessions.find(s => s.id === sessionId);

  if (!session) {
    alert('Veuillez sélectionner une session dans la liste déroulante.');
    return;
  }

  const report = generateInterviewReport(session);
  if (!report) return;

  const dateStr = new Date(report.startTime).toLocaleString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  // Render tab duration bars
  let tabBarsHtml = '';
  report.pageEntries.forEach(([pageName, secs]) => {
    const maxSecs = report.primaryTabTime || 1;
    const pct = Math.round((secs / maxSecs) * 100);
    tabBarsHtml += `
      <div class="tab-bar-item">
        <span class="tab-bar-name">${pageName}</span>
        <div class="tab-bar-track">
          <div class="tab-bar-fill" style="width: ${pct}%;"></div>
        </div>
        <span class="tab-bar-value">${secs}s</span>
      </div>
    `;
  });

  // Render project view duration bars
  let projectBarsHtml = '';
  if (report.projectEntries && report.projectEntries.length > 0) {
    const maxProjSecs = Math.max(...report.projectEntries.map(p => p[1])) || 1;
    report.projectEntries.forEach(([projTitle, secs]) => {
      const pct = Math.round((secs / maxProjSecs) * 100);
      const minDisplay = secs >= 60 ? `${Math.floor(secs / 60)}m ${secs % 60}s` : `${secs}s`;
      projectBarsHtml += `
        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem;">
          <span style="flex: 0 0 240px; font-weight: 500; font-size: 0.88rem; color: #f0f4ff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${projTitle}">${projTitle}</span>
          <div style="flex: 1; height: 12px; background: rgba(255,255,255,0.06); border-radius: 6px; overflow: hidden;">
            <div style="height: 100%; width: ${pct}%; background: linear-gradient(90deg, #10b981, #00d4ff); border-radius: 6px;"></div>
          </div>
          <span style="flex: 0 0 65px; text-align: right; font-weight: 600; color: #34d399; font-size: 0.88rem;">${minDisplay}</span>
        </div>
      `;
    });
  } else {
    projectBarsHtml = '<p style="color: var(--color-muted); font-size: 0.9rem;">Aucun temps spécifique enregistré sur les projets lors de cette session.</p>';
  }

  // Render top cards inspected
  let topCardsHtml = report.topCards.length > 0 
    ? report.topCards.map(([cardTitle, count]) => `<span class="badge" style="margin-right: 0.5rem; margin-bottom: 0.5rem;">${cardTitle} (${count}x)</span>`).join('')
    : '<span style="color: var(--color-muted);">Aucune carte détaillée ouverte.</span>';

  // Render recommendations list
  const recoListHtml = report.recommendations.map(r => `<li>${r}</li>`).join('');

  container.innerHTML = `
    <div class="report-card">
      <div class="report-header">
        <div>
          <div class="report-profile-name">${report.user?.label || 'Visiteur'}</div>
          <div class="report-profile-meta">Connecté le ${dateStr} &bull; Durée totale : <strong>${report.totalTimeMin} minutes</strong></div>
        </div>
        <div>
          <span class="badge-pill ${report.interestBadge}">${report.interestLevel}</span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; margin-bottom: 1.5rem;">
        <div>
          <h4 style="color: #fff; margin-bottom: 1rem; font-size: 1rem;">Temps passé par onglet :</h4>
          ${tabBarsHtml || '<p style="color: var(--color-muted);">Pas de temps enregistré.</p>'}
        </div>
        <div>
          <h4 style="color: #fff; margin-bottom: 0.8rem; font-size: 1rem;">Projets & fiches consultés :</h4>
          <div style="display: flex; flex-wrap: wrap; margin-bottom: 1.2rem;">
            ${topCardsHtml}
          </div>
          <h4 style="color: #fff; margin-bottom: 0.4rem; font-size: 1rem;">Téléchargement de CV :</h4>
          <p style="color: ${report.cvDownloaded ? '#34d399' : 'var(--color-muted)'}; font-weight: 500;">
            ${report.cvDownloaded ? 'Oui — CV consulté (' + report.cvLanguages.join(', ') + ')' : 'Non — aucun téléchargement direct'}
          </p>
        </div>
      </div>

      <div style="margin-top: 1rem; margin-bottom: 1.5rem; background: rgba(0, 0, 0, 0.25); padding: 1.25rem; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.08);">
        <h4 style="color: #fff; margin-bottom: 1rem; font-size: 0.95rem; display: flex; align-items: center; gap: 0.5rem;">
          ⏱️ Temps de vue par projet (sur cette visite) :
        </h4>
        ${projectBarsHtml}
      </div>

      <div class="reco-box">
        <div class="reco-title">Conseils & Stratégie pour votre Entretien :</div>
        <ul class="reco-list">
          ${recoListHtml}
        </ul>
      </div>

      <div style="display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1rem;">
        <button id="btn-copy-report" class="btn-action btn-secondary">Copier le Compte-Rendu</button>
        <button onclick="window.print()" class="btn-action">Imprimer / Exporter PDF</button>
      </div>
    </div>
  `;

  container.style.display = 'block';

  document.getElementById('btn-copy-report')?.addEventListener('click', () => {
    const projSummary = (report.projectEntries || []).map(([t, s]) => `- ${t}: ${s}s`).join('\n');
    const textToCopy = `RAPPORT D'ENTRETIEN — ${report.user?.label}\nDate: ${dateStr}\nDurée: ${report.totalTimeMin} min\nIntérêt: ${report.interestLevel}\nOnglet principal: ${report.primaryTab} (${report.primaryTabTime}s)\nCV Téléchargé: ${report.cvDownloaded ? 'Oui' : 'Non'}\n\nTemps de vue par projet:\n${projSummary || '- Aucun projet spécifique'}\n\nRecommandations pour l'entretien:\n${report.recommendations.map(r => '- ' + r.replace(/\*\*/g, '')).join('\n')}`;
    navigator.clipboard.writeText(textToCopy);
    alert('Rapport copié dans le presse-papier !');
  });
}

/**
 * Renders the session list filtered by profile.
 */
function renderSessionsList(filterProfile = 'all') {
  const container = document.getElementById('sessions-list');
  if (!container) return;

  const sessions = getAllSessions();
  const filtered = filterProfile === 'all' 
    ? sessions 
    : sessions.filter(s => s.user?.code === filterProfile);

  if (filtered.length === 0) {
    container.innerHTML = '<p style="color: var(--color-muted); text-align: center; padding: 2rem;">Aucune session trouvée pour ce filtre.</p>';
    return;
  }

  container.innerHTML = '';

  filtered.forEach(s => {
    const dateStr = new Date(s.startTime).toLocaleString('fr-FR', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const durationMin = Math.round((s.totalSeconds || 0)/60 * 10)/10;

    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <div>
        <div class="timeline-profile">
          <span style="color: var(--color-accent2);">${s.user?.label || 'Visiteur'}</span>
          <span class="badge" style="font-size: 0.75rem;">${s.user?.code || 'public'}</span>
        </div>
        <div class="timeline-details">
          Date : ${dateStr} &bull; Durée : <strong>${durationMin} min</strong> &bull; Plateforme : ${s.device?.platform || 'Web'} (${s.device?.screen || ''})
        </div>
        <div style="font-size: 0.85rem; color: var(--color-text); margin-top: 0.5rem;">
          Onglets visités : ${(Object.keys(s.pages || {})).join(', ') || 'aucun'} &bull; Événements : ${(s.events || []).length}
        </div>
      </div>
      <div>
        <button class="btn-action btn-secondary btn-inspect-session" data-id="${s.id}">Examiner cette visite</button>
      </div>
    `;

    item.querySelector('.btn-inspect-session')?.addEventListener('click', () => {
      const select = document.getElementById('report-session-select');
      if (select) {
        select.value = s.id;
        handleGenerateReport();
        window.scrollTo({ top: document.querySelector('.analytics-section').offsetTop - 80, behavior: 'smooth' });
      }
    });

    container.appendChild(item);
  });
}

/**
 * Initializes webhook UI controls.
 */
function initWebhookUI() {
  const input = document.getElementById('input-webhook-url');
  const btnSave = document.getElementById('btn-save-webhook');
  const btnTest = document.getElementById('btn-test-webhook');
  const statusEl = document.getElementById('webhook-status');

  const saved = localStorage.getItem(WEBHOOK_STORAGE_KEY) || '';
  if (input) input.value = saved;

  btnSave?.addEventListener('click', () => {
    const val = input.value.trim();
    localStorage.setItem(WEBHOOK_STORAGE_KEY, val);
    if (statusEl) {
      statusEl.textContent = 'Webhook sauvegardé ! Les futures visites enverront une alerte.';
      statusEl.style.display = 'block';
    }
  });

  btnTest?.addEventListener('click', async () => {
    const val = input.value.trim();
    if (!val) {
      alert('Veuillez d\'abord entrer une URL de Webhook.');
      return;
    }
    localStorage.setItem(WEBHOOK_STORAGE_KEY, val);
    if (statusEl) {
      statusEl.textContent = 'Envoi du ping de test en cours...';
      statusEl.style.display = 'block';
    }
    await notifyWebhook('test_ping', {
      message: 'Test réussi ! Votre Portfolio INP est connecté et vous préviendra lors des visites de recruteurs.',
      user: { label: 'Test Développeur' },
      time: new Date().toISOString()
    });
    if (statusEl) {
      statusEl.textContent = 'Ping envoyé ! Vérifiez votre canal de notification (Discord / Slack / Script).';
    }
  });
}
