/**
 * a11y.js — Accessibility Mode & Luminance-Based Contrast Engine
 * 
 * In accessibility mode, uses the WCAG 2.1 relative luminance algorithm:
 *   L = 0.2126 * R_lin + 0.7152 * G_lin + 0.0722 * B_lin
 * to determine whether text must be pure black (#000000) or pure white (#ffffff)
 * on every surface, ensuring maximum contrast (up to 21:1) and zero readability ambiguity.
 */

import { updateUrlParam, getUrlParam } from './settings.js';
import { calculateLuminance, getEffectiveBackgroundColor } from './luminance.js';

const WCAG_THRESHOLD = 0.179; // Threshold where contrast against white equals contrast against black

/**
 * Evaluates background luminance across the page and enforces strict black/white text.
 */
export function applyA11yLuminanceContrast() {
  const isA11y = document.documentElement.getAttribute('data-a11y') === 'true';
  if (!isA11y) return;

  // 1. Root / Body level evaluation
  const bodyBg = getEffectiveBackgroundColor(document.body);
  const bodyLum = calculateLuminance(bodyBg[0], bodyBg[1], bodyBg[2]);
  
  // Decide strictly between pure black and pure white
  const baseTextColor = bodyLum > WCAG_THRESHOLD ? '#000000' : '#ffffff';
  const baseBorderColor = bodyLum > WCAG_THRESHOLD ? '#333333' : '#cccccc';

  document.documentElement.style.setProperty('--a11y-text-color', baseTextColor);
  document.documentElement.style.setProperty('--color-text', baseTextColor);
  document.documentElement.style.setProperty('--color-muted', baseTextColor);
  document.documentElement.style.setProperty('--color-border', baseBorderColor);
  document.documentElement.style.setProperty('--font-color-auto', baseTextColor);
  document.documentElement.style.setProperty('--font-title-auto', baseTextColor);
  document.documentElement.style.setProperty('--font-muted-auto', baseTextColor);

  // 2. Surface-specific evaluation for cards, headers, buttons, navigation
  const surfaceSelectors = [
    'body',
    '.card',
    '.hero-card',
    '.about-card',
    '.uvp-card',
    '.pitch-card',
    '.contact-card',
    '.contact-card__link',
    '.page-header',
    '.section-header',
    '.career-item',
    '.modal-panel',
    '.badge',
    '.settings-content',
    '.auth-card'
  ];

  const elements = document.querySelectorAll(surfaceSelectors.join(', '));

  elements.forEach(el => {
    const bg = getEffectiveBackgroundColor(el);
    const lum = calculateLuminance(bg[0], bg[1], bg[2]);
    const chosenTextColor = lum > WCAG_THRESHOLD ? '#000000' : '#ffffff';

    el.style.setProperty('--card-font-color', chosenTextColor);
    el.style.setProperty('--card-title-color', chosenTextColor);
    el.style.setProperty('--card-muted-color', chosenTextColor);
    el.style.setProperty('color', chosenTextColor);

    // Enforce high-contrast card border contour on contact-card in accessibility mode
    if (el.classList.contains('contact-card')) {
      el.style.borderColor = chosenTextColor === '#000000' ? '#000000' : '#ffffff';
      el.style.borderWidth = '2px';
      el.style.borderStyle = 'solid';
    }

    // Apply directly to text nodes inside this surface
    const textChildren = el.querySelectorAll('h1, h2, h3, h4, p, span, li, a, strong, em, button');
    textChildren.forEach(child => {
      // If child has its own distinct opaque background (e.g. a tag badge or button)
      const childStyle = window.getComputedStyle(child);
      const childBg = childStyle.backgroundColor;
      if (childBg && childBg !== 'transparent' && childBg !== 'rgba(0, 0, 0, 0)') {
        const cBg = getEffectiveBackgroundColor(child);
        const cLum = calculateLuminance(cBg[0], cBg[1], cBg[2]);
        child.style.color = cLum > WCAG_THRESHOLD ? '#000000' : '#ffffff';
      } else {
        child.style.color = chosenTextColor;
      }
    });

    el.setAttribute('data-a11y-lum', lum.toFixed(3));
    el.setAttribute('data-a11y-text', chosenTextColor === '#000000' ? 'black' : 'white');
  });

  // Expose diagnostic state
  window.__a11yLuminanceState = {
    active: true,
    bodyLuminance: bodyLum.toFixed(4),
    baseTextColor,
    algorithm: 'WCAG 2.1 relative luminance threshold L > 0.179'
  };
}

/**
 * Removes inline accessibility text overrides when returning to standard mode.
 */
export function removeA11yLuminanceContrast() {
  document.documentElement.style.removeProperty('--a11y-text-color');
  document.documentElement.style.removeProperty('--color-text');
  document.documentElement.style.removeProperty('--color-muted');
  document.documentElement.style.removeProperty('--color-border');
  document.documentElement.style.removeProperty('--font-color-auto');
  document.documentElement.style.removeProperty('--font-title-auto');
  document.documentElement.style.removeProperty('--font-muted-auto');

  const elements = document.querySelectorAll('[data-a11y-lum]');
  elements.forEach(el => {
    el.style.removeProperty('--card-font-color');
    el.style.removeProperty('--card-title-color');
    el.style.removeProperty('--card-muted-color');
    el.style.removeProperty('color');
    el.style.removeProperty('border-color');
    el.style.removeProperty('border-width');
    el.style.removeProperty('border-style');
    el.removeAttribute('data-a11y-lum');
    el.removeAttribute('data-a11y-text');

    const textChildren = el.querySelectorAll('h1, h2, h3, h4, p, span, li, a, strong, em, button');
    textChildren.forEach(child => {
      child.style.removeProperty('color');
    });
  });

  window.__a11yLuminanceState = { active: false };
}

/**
 * Initializes accessibility mode listeners and URL binding.
 */
export function initA11y() {
  function setA11y(isActive) {
    const a11yLink = document.getElementById('theme-a11y');
    if (isActive) {
      document.documentElement.setAttribute('data-a11y', 'true');
      updateUrlParam('a11y', 'true');
      if (a11yLink) a11yLink.href = './css/themes/a11y.css';
      // Apply luminance-based text contrast calculation
      setTimeout(applyA11yLuminanceContrast, 50);
    } else {
      document.documentElement.removeAttribute('data-a11y');
      updateUrlParam('a11y', 'false');
      if (a11yLink) a11yLink.href = '';
      removeA11yLuminanceContrast();
    }
  }

  // Init from URL param
  const a11yParam = getUrlParam('a11y');
  setA11y(a11yParam === 'true');

  window.addEventListener('request-a11y', (e) => {
    setA11y(e.detail === 'true');
  });

  // Re-evaluate luminance if theme or language changes while in A11y mode
  window.addEventListener('themechange', () => {
    if (document.documentElement.getAttribute('data-a11y') === 'true') {
      setTimeout(applyA11yLuminanceContrast, 60);
    }
  });

  document.addEventListener('langchange', () => {
    if (document.documentElement.getAttribute('data-a11y') === 'true') {
      setTimeout(applyA11yLuminanceContrast, 60);
    }
  });

  // Expose to window for testing / verification
  window.applyA11yLuminanceContrast = applyA11yLuminanceContrast;
}
