# Bébétopédie

Outil de suivi de la bébétopédie d'Animal Crossing: New Horizons — fait pour usage perso. Permet de tracker les 200 bestioles capturables (poissons, insectes, créatures marines), de voir ce qui est disponible en ce moment, et de planifier le mois en cours.

PWA installable sur téléphone ou tablette, offline-first, zéro backend.

**→ [Ouvrir depuis GitHub Pages](https://gregcesi.github.io/B-b-top-die/)**

---

## Ce que ça fait

- **Aujourd'hui** — bestioles disponibles à l'heure courante, puis créneaux à venir dans la journée
- **Ce mois** — urgences de fin de mois, nouveautés, grille complète avec navigation mois par mois
- **Saisie initiale** — grille fidèle à l'ordre Critterpédie, 5 lignes × N colonnes, scroll horizontal avec snap. Pour cocher son état de départ en regardant son Switch
- **Filtres globaux** — par catégorie (poissons / insectes / marines), manquants seulement, pluie uniquement
- **Export / Import** — JSON copiable-collable pour sauvegarder ou transférer son état entre appareils
- **Offline-first** — fonctionne sans réseau après le premier chargement

## Installation sur téléphone

### iPhone / iPad (Safari)

Ouvre le lien dans Safari → bouton partage → **"Sur l'écran d'accueil"**. L'app s'installe comme une vraie application, plein écran.

### Android (Chrome)

Chrome affiche une bannière d'installation automatiquement. Sinon : menu → **"Ajouter à l'écran d'accueil"**.

## Stack

Nuxt 3 · Vue 3 Composition API · Pinia · VueUse · @vite-pwa/nuxt — hémisphère nord hardcodé, données ACNH bundlées (200 icônes incluses).
