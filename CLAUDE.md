# CLAUDE.md — bebetopedia

## Contexte projet

Application offline-first pour traquer la bébétopédie d'Animal Crossing: New Horizons (200 bestioles : 80 poissons, 80 insectes, 40 créatures marines). Trois vues : **Aujourd'hui** (créneaux horaires en cours), **Ce mois** (urgences fin de mois + nouveautés), **Saisie initiale** (grille fidèle à l'UI in-game pour amorcer l'état de départ). Pas de backend, hémisphère nord hardcodé, mobile-first, usage perso.

## Stack imposée

- **Nuxt 3** — framework Vue, mode SPA ou SSG (au choix selon livrable PWA)
- **Vue 3** Composition API exclusivement, `<script setup lang="ts">` partout
- **TypeScript strict** — `strict: true`, `typeCheck: true` dans `nuxt.config.ts`
- **Tailwind CSS** via `@nuxtjs/tailwindcss` — pas de CSS modules sauf exception justifiée
- **Pinia** via `@pinia/nuxt` — state global typé
- **VueUse** via `@vueuse/nuxt` — `useStorage` pour la persistance localStorage typée, `useNow` pour l'horloge réactive
- **@vite-pwa/nuxt** — PWA installable, offline-first
- **pnpm** — package manager

## Artefacts d'amorçage

Trois artefacts ont été produits dans la conversation Claude.ai d'amorçage. Ils sont la **source de vérité** pour le projet, à utiliser dès la Phase 1 :

| Fichier | Rôle | Emplacement repo |
|---|---|---|
| `dashboard-prototype.html` | Prototype HTML autonome (~100 ko) avec dataset slim inliné, 3 vues fonctionnelles, palette CSS, animations. **Spec visuelle de référence** + source du dataset slim. | `_reference/dashboard-prototype.html` (dans `.gitignore` ou non, au choix) |
| `acnh_bebetopedia_dataset.json` | Dataset complet (~200 ko) avec tous les champs (lieux, raretés, mois, heures, prix, descriptions musée EN, métadonnées). | À traiter en Phase 1 : extraire le slim vers `assets/data/critters.json` |
| `acnh_bebetopedia_dataset.xlsx` | Excel de revue (5 feuilles, multilangues). **Hors repo**, archive perso. | — |

Le **dataset slim** utilisé à l'exécution est extrait directement du prototype HTML (variable `const DATA = {...}` dans le `<script>`) ou régénéré via `scripts/build-dataset.ts`. Schéma slim défini ci-dessous.

## Architecture cible

3 vues principales, layout commun avec header (date, stats globales) + tabs + filtres :

- `/` (default) — **Aujourd'hui** : bloc hero "Maintenant" (filtré sur l'heure courante) + sections "Plus tard aujourd'hui" groupées par heure de prochaine ouverture de créneau
- `/mois` — **Ce mois** : sections "🔥 Disparaît bientôt", "✨ Nouveau ce mois-ci", grille complète. Navigation prev/next mois.
- `/saisie` — **Saisie initiale** : grille 5 lignes × N colonnes (16 pour fish/bugs, 8 pour sea), ordre column-major par ID Critterpedia, scroll horizontal avec snap. Silhouettes pour non-capturés.

**Composables clés** :
- `useCritters()` — accès au dataset, filtres dérivés (par mois, par heure, par lieu, par météo)
- `useCaught()` — wrap autour du store, helpers `isCaught(kind, id)`, `toggle(kind, id)`, compteurs
- `useNow()` — wrap autour de VueUse `useNow`, expose mois courant + heure courante

**Store Pinia** : `useCaughtStore` — single store, persisté via VueUse `useStorage('bebetopedia-v1', ...)`.

## Schéma de données slim

Schéma cible par bestiole (TypeScript) :

```ts
interface Critter {
  k: 'fish' | 'bugs' | 'sea'    // kind
  i: number                      // id Critterpedia (1-80 ou 1-40)
  fr: string                     // nom français (name-EUfr)
  en: string                     // nom anglais (name-EUen)
  m: number[]                    // mois disponibles, hémisphère N (1-12)
  t: number[]                    // heures disponibles (0-23)
  l: string                      // lieu en français
  w: 'rain' | ''                 // météo nécessaire
  r: string                      // rareté
  p: number                      // prix Nook
  ic: string                     // chemin local '/icons/{kind}/{i}.png'
  sh?: string | number           // taille d'ombre (fish, sea uniquement)
  cj?: number                    // prix CJ (fish uniquement)
  fk?: number                    // prix Lionel (bugs uniquement)
  sp?: string                    // vitesse d'ombre (sea uniquement)
}
```

Format de stockage utilisateur :

```ts
interface CaughtState {
  caught: {
    fish: Record<string, string | null>  // id → date ISO de 1ère capture, ou null
    bugs: Record<string, string | null>
    sea: Record<string, string | null>
  }
}
```

Convention : présent dans l'objet = capturé. Absent = non capturé.

## Règles de développement

### Données ACNH

- **Source unique runtime** : `assets/data/critters.json`, committé dans le repo.
- **Hémisphère NORD hardcodé.** Pas de switch utilisateur, pas de variable de configuration.
- **Icônes bundlées** dans `public/icons/{fish,bugs,sea}/{id}.png`. **Aucun hotlink runtime** vers acnhapi.com ou GitHub.
- **Météo** : 2 bestioles rain-only dans tout le jeu (cœlacanthe, escargot). Ne pas surconcevoir.

### State & persistance

- **localStorage uniquement** via VueUse `useStorage('bebetopedia-v1', ...)`. Pas de sync cloud, pas de comptes, pas d'auth.
- **Export/import** : modale avec textarea copiable + bouton clipboard. **NE JAMAIS s'appuyer uniquement sur le download Blob** — il est bloqué dans certains navigateurs sandboxés (notamment l'iframe artifact de Claude.ai). Toujours offrir copier-coller comme méthode primaire, le download en bonus.

### UX/UI

- **Mobile-first.** Toujours valider d'abord sur viewport étroit (~380px). Tablette/desktop = bonus.
- **Vue Saisie initiale = fidélité au jeu.** Ordre Critterpedia, 5 lignes × N colonnes, column-major (chunks de 5 critters), scroll horizontal avec scroll-snap. Silhouettes pour non-capturés via `filter: brightness(0) opacity(0.4)`, badge ID `#XX` visible top-left.
- **Aesthetic carnet de naturaliste.** Palette papier/mousse/terracotta — voir `_reference/dashboard-prototype.html` pour les hex exacts (variables CSS `--paper`, `--moss`, `--terracotta`, etc.). Display = Fraunces (serif italique). Body = DM Sans. Mono = DM Mono. **Pas de pastel ACNH-générique, pas de gradient violet, pas d'Inter.**
- **Filtres globaux** dans une barre de chips : Tous/Poissons/Insectes/Marines + "Manquants seulement" + "Pluie 🌧". Persistent entre vues sauf Saisie.
- **Toast undo** systématique sur toggle de capture (5s).

### Performance / PWA

- **Installable** dès le premier commit fonctionnel. Manifest avec `name: "Bébétopédie"`, `theme_color: "#5d8a3a"`, icônes app.
- **Offline-first.** Tout doit fonctionner sans réseau après le premier chargement (data + icônes bundlées).
- Pas d'analytics, pas de tracking, pas d'API tierce au runtime.
- Bundle total cible < 2 MB (200 icônes ~5-10 ko chacune + JS/CSS).

### Qualité

- **TypeScript strict.** Pas de `any` toléré sauf justification commentée.
- **Pas de tests unitaires en V1.** L'app est suffisamment simple pour validation visuelle. À reconsidérer si la base grandit.
- **Pas de console.log** dans le code livré.

## Workflow Claude Code

- **Une étape à la fois.** Validation systématique avant la suivante. Jamais d'enchaînement multi-livrables sans confirmation explicite.
- **`str_replace` ciblé** sur les blocs concernés. Pas de réécriture complète des fichiers existants.
- **Pas de préambule, pas de postambule.** Le code parle de lui-même.
- **`IMPLEMENTATION.md` est ta carte de route.** Lire en début de session pour situer où on en est. Mettre à jour les cases à cocher au fur et à mesure des livrables validés.
- Lorsque tu as un doute sur le scope d'une demande ou un trade-off non couvert par CLAUDE.md ou IMPLEMENTATION.md, **demande avant de coder**.
