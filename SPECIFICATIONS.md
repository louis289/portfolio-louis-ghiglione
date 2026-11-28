# 📋 Spécifications du Portfolio — Louis Ghiglione

## Informations générales

| Champ | Valeur |
|---|---|
| **Nom** | Louis Ghiglione |
| **GitHub** | louis289 |
| **Repo** | `portfolio-louis-ghiglione` |
| **URL GitHub Pages** | https://louis289.github.io/portfolio-louis-ghiglione/ |
| **Cours** | CAM L3 FISA – Semester 5 – Module 1 – Marketing 4 Careers |
| **Deadline** | Jeudi 3 décembre 2026, 18h00 (sur Moodle) |

---

## 🚫 Non-négociables (extrait PDF `CAM_L3_FISA_S5_EVALUATION.pdf`)

> Ces points sont éliminatoires ou fortement pénalisés.

- **6 onglets obligatoires** et tous avec du vrai contenu (un onglet vide est sanctionné)
  1. Welcome
  2. Projects
  3. Career
  4. Mobility
  5. Passions
  6. Civic Engagement
- **Onglet Career** — contient impérativement :
  - Une vraie offre d'emploi ciblée
  - CV **et** lettre de motivation adaptés (en anglais ET en français)
  - Profil LinkedIn à jour (poste actuel = apprenti)
  - 2 interviews My Job Glasses® rédigées (qui, pourquoi, ce que j'ai appris) — hors famille, maître d'apprentissage et équipe directe
- **Pitch vidéo** : 3 min (±30 s), en anglais, parlé naturellement — un pitch lu ou récité = **0/20**
- **Pas de texte placeholder** ni de traduction machine non relue
- **Tous les liens doivent fonctionner** depuis un autre appareil avant le dépôt
- **Dépôt sur Moodle** avant le 3 décembre 2026 à 18h00
- Personnalisation obligatoire : tes photos, tes projets, ton entreprise — pas un template intact

### 📊 Grille de progression (4 niveaux)
| Niveau | Critère |
|---|---|
| **Present** | 6 onglets en ligne, tous les liens fonctionnent |
| **Personal** | Tes photos, ta voix, ton entreprise nommée |
| **Concrete** | Noms, dates, résultats — pas d'adjectifs vagues ; vraie offre d'emploi |
| **Coherent** | Un seul UVP cohérent dans CV, lettre, LinkedIn et pitch |

---

## ⚙️ Technique

### Stack
- **Langage** : HTML + CSS + JS vanilla (pas de framework)
- **Hébergement** : GitHub Pages (branche `main`, dossier `/`)
- **Repo local** : `/home/n7student/Documents/PortfolioINP/`
- **Serveur local** : `python3 -m http.server 3000` → http://localhost:3000

### Architecture & Outils Modernes
- **Rendu Data-Driven** : Tout le contenu texte et liens provient de `data/translations.json`.
- **Framework Template** : Les éléments de structure (nav, footer, modal, blobs) sont isolés dans `css/template.css` et `css/theme-3ea.css`.
- **Paramètres d'URL** : L'état (langue, thème, accessibilité) est mémorisé via les paramètres d'URL (`?lang=fr&theme=light`) et se propage lors de la navigation.
- **Accessibilité (A11y)** : Mode WCAG avec contrastes maximaux et arrêt complet des animations.
- **Système de Tags (Auto-recommandation)** : Tags cliquables ouvrant une page dynamique `tag.html` qui suggère d'autres tags par algorithme de co-occurrence.
- **Dashboard & CMS Local** : La page `status.html` intègre :
  1. Le suivi de complétion (barres de progression via `up_to_date: true/false`).
  2. Une checklist des contraintes CAM.
  3. Un **Éditeur JSON Graphique** complet permettant d'ajouter des éléments (compétences, offres, etc.) et de télécharger le JSON final, destiné aux utilisateurs non-techniques.
- **Sécurité Multi-Mots de Passe & Intelligence Recruteur (`analytics.html`)** :
  1. Protection par mot de passe segmenté (`TtHhygQB` pour le recruteur cible, `N7cam2026/l` pour les enseignants CAM, `n7` standard).
  2. Mémorisation de session et bypass automatique via URL (`?pwd=...`).
  3. Suivi télémétrique des temps passés par onglet, projets cliqués, et téléchargements de CV.
  4. Générateur de débrief d'entretien prédictif fournissant des recommandations concrètes à Louis avant son entretien d'embauche.
  5. Passerelle webhook pour alerte instantanée sur mobile (Discord, Make, etc.).

### Authentification Git
- **Méthode** : Token GitHub (PAT) intégré dans l'URL remote
- **Remote** : `https://louis289:<TOKEN>@github.com/louis289/portfolio-louis-ghiglione.git`
- ⚠️ Ne jamais commiter le token dans un fichier

### Workflow de mise à jour
```bash
# Depuis /home/n7student/Documents/PortfolioINP/
git add .
git commit -m "description du changement"
git push origin main
# GitHub Pages met ~1 min à se mettre à jour
```

### Fichiers du projet
```
PortfolioINP/
├── index.html           ← page principale (6 onglets)
├── SPECIFICATIONS.md    ← ce fichier
├── README.md
└── CAM_L3_FISA_S5_EVALUATION.pdf  ← sujet du cours
```

---

## 🎨 Esthétique

### Identité visuelle
- **Style** : Dark mode · Glassmorphism · Design premium
- **Ambiance** : Moderne, épuré, tech — donne envie de scroller

### Palette de couleurs
| Variable | Valeur | Usage |
|---|---|---|
| `--bg` | `#080b14` | Fond principal |
| `--surface` | `#0f1322` | Fond secondaire |
| `--accent` | `#6d4aff` | Violet — CTA, titres |
| `--accent2` | `#00d4ff` | Cyan — badges, highlights |
| `--text` | `#f0f4ff` | Texte principal |
| `--muted` | `#7a85a3` | Texte secondaire |

### Typographie
- **Police** : [Outfit](https://fonts.google.com/specimen/Outfit) (Google Fonts)
- **Poids utilisés** : 300 · 400 · 500 · 600 · 800

### Composants UI
- **Background** : Blobs animés avec `filter: blur(90px)` et animation `drift`
- **Cards** : `background: rgba(255,255,255,0.04)` + `border: 1px solid rgba(255,255,255,0.08)` + hover lift
- **Nav** : Fixed, `backdrop-filter: blur(20px)`, tabs JS sans rechargement de page
- **Badges** : Pills cyan semi-transparents
- **Titres** : Gradient `linear-gradient(135deg, #fff, var(--accent2))` en `background-clip: text`
- **Transitions** : `0.2s–0.25s ease`, animations `fadeIn` au changement d'onglet

### À définir avec Louis
- [ ] Photo de profil → à fournir
- [ ] Couleurs / style à ajuster selon préférences ?
- [ ] Sections et contenu réels (remplis onglet par onglet)

---

## ✅ Checklist globale

### Technique
- [x] Repo GitHub configuré en public (`portfolio-louis-ghiglione`)
- [x] Git initialisé en local
- [x] Token GitHub configuré
- [x] Pushes synchronisés sur `origin/main`
- [x] GitHub Pages activé et en ligne : https://louis289.github.io/portfolio-louis-ghiglione/
- [x] Fallback PDF généré (`assets/Portfolio_Fallback.pdf`)
- [x] Sitemap SEO généré (`sitemap.xml`)
- [x] Suppression de tous les emojis sur le site public
- [x] Serveur local configuré (`python3 -m http.server 3000`)

### Contenu intégré dans le site
- [x] Welcome : bio complète N7 / ISAE-SUPAERO (CIMI-DEOS) + UVP
- [x] Projects : 12 projets documentés avec tags allégés, vraies photos et modales (`proj_0` structuré méthode Séance 4 Thierry Bosch)
- [x] Mobility : Mobilité confirmée Été 2027 (13 semaines, 21 juin – 17 septembre 2027) chez IRnova AB (Stockholm/Kista, Suède) avec carte Leaflet
- [x] Passions : 5 centres d'intérêt personnels avec vraies photos + vidéo Hyperion DIY (Escalade, Maker/DIY, Scoutisme)
- [x] Civic : 3 engagements associatifs détaillés (Chef scout +40h RSE + galerie complète + preuves Insta, BDE Paris, PIA/Park4Move)
- [x] Career : Offre Thales Alenia Space FPGA + CV (EN) et Lettre de motivation format texte classique (EN)
- [x] Contact : Carte 3D interactive, export vCard (.vcf) et coordonnées à jour

### Actions restantes à réaliser par Louis (CAM S5)
- [ ] Career : Remplacer `assets/CV_Louis_Ghiglione_FR.pdf` par la vraie version française du CV (actuellement copie EN) et adapter les 2 CV à l'offre Thales FPGA
- [ ] Career : Réaliser les 2 interviews réelles (My Job Glasses, LinkedIn ou alumni — hors famille directe, maître d'apprentissage et équipe) et renseigner le bilan (qui, pourquoi, enseignements)
- [ ] Pitch vidéo : S'entraîner avec `ELEVATOR_PITCH_SCRIPT.md`, enregistrer la vidéo de 3 min (+/- 30s) en anglais (sans lire!) et intégrer le lien YouTube
- [ ] Passions : Optionnel — ajouter 1 vraie photo VTT et 1 photo Espace/Tolosat/BIA (les images IA ont été retirées)
- [ ] Avant le 3 décembre 18h00 : Tester tous les liens depuis un autre appareil et déposer sur Moodle
