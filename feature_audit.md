# Feature Audit & Evolution Tracking

## Requested on 2026-09-29

### 1. PDF Generator Enhancements (COMPLETED)
- [x] Add contact information to the PDF.
- [x] Fix the Welcome section in the PDF.
- [x] Add the CV and Motivation Letter PDFs as annexes via QR code links.
- [x] Add a YouTube link with a QR code in the PDF.
- [x] Language choice for PDF: Radio buttons added next to the download button.
- [x] Add photos (from projects, passions, etc.) to the PDF.

### 2. Bugs Fixed
- [x] Fix `passions.html` rendering bug (was empty due to grid-3 selector missing in renderer).

### 3. Theme & Accessibility Overhaul
- [ ] Total CSS overhaul for Light Mode: Re-evaluate colors from scratch.
- [ ] Total CSS overhaul for Accessibility Mode: Fix issues and ensure a perfect clean look.

### 4. Content Population
- [ ] Populate translations.json with all raw text provided by the user in `liste.txt` (LinkedIn data, Who am I, PIA, Scoutisme, etc.).

### 5. Style & Background Fixes (COMPLETED on 2026-09-30)
- [x] Removed full-width matte overlay blocking the background effects at the top of pages (`projects`, `passions`, `civic`, `contact`, `career`).
- [x] Scoped `.modal-backdrop` to `.modal-overlay` and prevented orphan backdrops from displaying.
- [x] Removed duplicate/orphan backdrop injection from `renderer.js` and `contact.html`.
- [x] Unified modal article opening in `modal.js` so all dynamically generated cards open correctly with modal dialog.
- [x] Added `fx-electric.css` and enhanced electrical effect opacity for vibrant glowing blobs and circuit traces.
- [x] Fixed light mode body background to transparent so background effects remain visible.

### 6. Tag Interconnection & Lexicon System (COMPLETED on 2026-09-30)
- [x] Interlinked tags across `projects`, `passions`, `civic`, and `experience` in `data/translations.json`.
- [x] Created `tags_info` bilingual technical and encyclopedic dictionary (ISAE-SUPAERO, Microélectronique, CMOS, ASIC, FPGA, VHDL, CADENCE, LoRaWAN, IoT, Scoutisme, etc.) with external links to official sites.
- [x] Overhauled `tag.html` and `js/tags.js` with category pills, technical descriptions, provenance badges, and co-occurring tag suggestions.
- [x] Added `stopPropagation()` on tag badges to enable smooth navigation without triggering modal dialogs.

### 7. Readability, Frosted Card Containers & Luminance Engine (COMPLETED on 2026-09-30)
- [x] Created `.hero-card` on `index.html` to house the hero subtitle and CTA inside a frosted glass card, shielding text from moving background traces.
- [x] Created `.about-card` on `index.html` framing avatar, status badge, biography paragraphs, and technology badges in an executive glass card.
- [x] Converted standalone `.section-desc` across sections into frosted pill containers with backdrop filters.
- [x] Upgraded `.page-header` across all inner pages (`projects.html`, `career.html`, `passions.html`, `civic.html`, `mobility.html`, `contact.html`) to frosted glass cards.
- [x] Built WCAG 2.1 dynamic relative luminance and contrast engine in `js/luminance.js` that inspects background colors, computes contrast ratios, and dynamically assigns high-contrast font colors across light and dark themes.

### 8. Settings Icon Modernization (COMPLETED on 2026-09-30)
- [x] Replaced the emoji gear (`⚙️`) in `partials/nav.html` with a sober, modern vector SVG (sliders/tuning icon).
- [x] Upgraded `.settings-toggle` button styling in `css/template.css` to match navbar aesthetics (38x38px, glassmorphic card background, subtle border, hover micro-interaction).

### 9. Long-Press Contact & ICS / VCF Exporter (COMPLETED on 2026-09-30)
- [x] Created `js/contact-export.js` with unified touch, pointer and keyboard long-press detection (550ms hold).
- [x] Integrated trigger on navbar `Contact` link (accessible anywhere across the portfolio), on the 3D contact card on `contact.html`, and via a direct export button.
- [x] Added visual press-and-hold feedback animation (`.is-long-pressing` pulse-ring) and haptic vibration (`navigator.vibrate`).
- [x] Implemented RFC 5545 iCalendar (`.ics`) generator with embedded base64 profile photo, emails, and LinkedIn URL.
- [x] Implemented vCard 3.0 (`.vcf`) generator for native iOS/Android contact saving with embedded base64 photo, emails, and LinkedIn URL.
- [x] Designed glassmorphic modal with contact preview, direct download buttons, and 1-click clipboard copy.

### 10. Contact Card & Header Download Button
- [x] Replaced export button icon with official download SVG arrow and positioned it in header paragraph.
- [x] Streamlined export to native vCard (.vcf) with Base64 photo and dynamic contact channels.

### 11. Contact Card 15h49 Restoration & Unhindered Clickability (COMPLETED on 2026-09-30)
- [x] Restored exact 15h49 parallax calculation (`MAX_TILT = 15`) and natural specular lighting in `js/tilt.js`.
- [x] Restored SVG noiseFilter grain texture and overlay glare in `css/components.css`.
- [x] Removed long-press pointer events on the contact card so all links (email, LinkedIn, GitHub, phone) are 100% directly clickable without delay or capture.

### 12. Career Page Structure (COMPLETED on 2026-09-30)
- [x] Positioned Objectives & Career Preparation (Offre ciblée, LinkedIn, Interviews My Job Glasses, CV, Lettre) at the TOP of `career.html` as prioritized by academic evaluation guidelines.
- [x] Positioned Past Experiences & Jobs (ISAE-SUPAERO, Fare Ingénierie, IUT GEII & PIA) directly below, with click-to-open modal detailing positions held, related projects, and mobilities.

### 13. Universal Tag Retransmission in Modals (COMPLETED on 2026-09-30)
- [x] Unified tag resolution in `js/modal.js` to draw from both `article.tags` and `item.tags`.
- [x] Synchronized tags in `data/translations.json` across all sections (projects, passions, civic, mobility, career) so every modal dialog retransmits interactive tags.

### 14. 100% Data-Driven Flexible Contact Channels (COMPLETED on 2026-09-30)
- [x] Eliminated hardcoded `CONTACT_INFO` from JS; completely powered by `data/translations.json`.
- [x] Supports arbitrary channels (multiple emails, phones, LinkedIn, Instagram, GitHub) with dynamic SVGs on the 3D card, in the modal preview, and in `.vcf` export.

### 15. GitHub Pages Deployment & CAM Compliance Audit (COMPLETED on 2026-11-26)
- [x] Repositorium configuré en public et GitHub Pages activé avec succès sur `main` (`https://louis289.github.io/portfolio-louis-ghiglione/`).
- [x] Vérification de l'accessibilité HTTP (200 OK) sur toutes les pages et ressources (index, projects, career, mobility, passions, civic, contact, translations.json, CV PDF).
- [x] Génération de `assets/Portfolio_Fallback.pdf` pour le mode hors-ligne / secours.
- [x] Mise en place de `assets/CV_Louis_Ghiglione_FR.pdf` pour prévenir les liens brisés sur le CV français.
- [x] Création de `sitemap.xml` conforme à `robots.txt`.
- [x] Nettoyage complet de tous les emojis restants sur le site pour une sobriété professionnelle conforme aux instructions.
- [x] Audit complet des consignes `CAM_L3_FISA_S5_EVALUATION.pdf` et documentation détaillée des éléments restants pour l'étudiant.

### 16. Multi-Password Protection & Recruiter Analytics Engine (COMPLETED on 2026-11-26)
- [x] Configured segmented passwords: `TtHhygQB` (Recruteur Entreprise) and `N7cam2026/l` (Évaluateur CAM S5).
- [x] Built `js/analytics.js` tracking time per tab, project card modals opened, and CV downloads.
- [x] Built `analytics.html` dashboard with metrics, filter by recruiter code, and session explorer.
- [x] Built AI Interview Preparation Generator (`generateInterviewReport()`) providing tailored talking points and recruiter interest score based on browsing behavior.
- [x] Added Webhook integration (Discord, Slack, Google Apps Script) for instant mobile alerts when a target employer connects.
