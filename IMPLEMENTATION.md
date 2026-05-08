# IMPLEMENTATION.md — bebetopedia

> Plan d'exécution séquencé. Évolue au fil de l'implémentation : cocher les livrables au fur et à mesure.
> Pour les invariants (stack, règles permanentes, schémas), voir `CLAUDE.md`.

---

## État global

- **Phase courante :** Phase 1 — Fondations
- **Bestioles capturées dans le prototype** (à reporter à la première installation) : voir export JSON livré dans la conversation d'amorçage

---

## Schémas cibles

> Schémas exacts à affiner au moment du Livrable correspondant — base de travail, pas contrat figé. La version canonique vit dans `CLAUDE.md` § Schéma de données slim.

### `Critter` (déjà fixé dans CLAUDE.md)

Voir `CLAUDE.md` § Schéma de données slim. Pas d'évolution prévue avant la fin de la Phase 1.

### `CaughtState` (déjà fixé dans CLAUDE.md)

Voir `CLAUDE.md`. Pas d'évolution prévue.

### `Filters` (à affiner en Phase 2)

```ts
interface Filters {
  kind: 'all' | 'fish' | 'bugs' | 'sea'
  missingOnly: boolean
  rainOnly: boolean
}
```

### `DesignTokens` (à extraire en Phase 2)

CSS variables à porter depuis le prototype HTML vers `assets/css/main.css` :
`--paper`, `--paper-warm`, `--paper-soft`, `--paper-edge`, `--ink`, `--ink-soft`, `--ink-faded`, `--moss`, `--moss-deep`, `--leaf`, `--leaf-pale`, `--terracotta`, `--ochre`, `--coral`, `--rain`, `--gold`. Plus les `--shadow-*`, `--r-*`, fontes (Fraunces, DM Sans, DM Mono).

---

## Phases

### Phase 1 — Fondations (M)

> Setup Nuxt + bundle des données et icônes. Aucun fichier métier à ce stade au-delà des types TS.

- [ ] **Livrable 1** — Setup Nuxt 3 + 4 modules + arborescence + config de base (voir premier prompt dans le kickoff)
- [ ] **Livrable 2** — `scripts/build-dataset.ts` qui clone `alexislours/ACNHAPI`, parse `fish.json`/`bugs.json`/`sea.json`, applique les mappings FR (lieux), extrait la météo depuis la string `location`, et produit `assets/data/critters.json` au schéma slim
- [ ] **Livrable 3** — Téléchargement des 200 icônes depuis `raw.githubusercontent.com/alexislours/ACNHAPI/master/icons/{kind}/{id}.png` vers `public/icons/{kind}/{id}.png` (idéalement intégré au même script `build-dataset.ts`)
- [ ] **Livrable 4** — Types TS dans `types/critter.ts` (`Critter`, `CaughtState`, `Filters`, `Kind`)
- [ ] **Livrable 5** — `assets/css/main.css` avec les CSS variables du prototype (palette + shadows + radii) + import des Google Fonts Fraunces/DM Sans/DM Mono dans `nuxt.config.ts`

✅ **Point de validation 1 :**
- `pnpm dev` lance l'app blank sans erreur
- `assets/data/critters.json` contient 200 entrées valides (80 fish + 80 bugs + 40 sea)
- `public/icons/{fish,bugs,sea}/` contient 200 PNG totalisant < 2 MB
- Les 3 fontes sont chargées (vérifiable via DevTools Network)

---

### Phase 2 — State & Layout (S)

> Plomberie commune avant les vues. Une fois cette phase finie, ajouter une vue est trivial.

- [ ] **Livrable 6** — Store Pinia `stores/caught.ts` (`useCaughtStore`) : state `caught` typé, actions `toggle(kind, id)`, `reset(kind?)`, `import(state)`, `export()`. Persistance via VueUse `useStorage('bebetopedia-v1', state)`.
- [ ] **Livrable 7** — Composable `composables/useCritters.ts` : charge `critters.json` une fois, expose `all`, `byKind`, et helpers `availableThisMonth(month)`, `availableNow(date)`, `disappearsThisMonth(c, month)`, `newThisMonth(c, month)`.
- [ ] **Livrable 8** — Composable `composables/useNow.ts` : wrap autour de VueUse `useNow({ interval: 30_000 })`, expose `currentMonth`, `currentHour`, `currentDate` réactifs.
- [ ] **Livrable 9** — Composable `composables/useFilters.ts` : state `kind`, `missingOnly`, `rainOnly` partagé, fonction `passes(c)` exportée.
- [ ] **Livrable 10** — Layout `layouts/default.vue` : header (titre, sub, 2 stat-cards), nav tabs (3 vues), barre de filtres globaux. Composants extraits : `<AppHeader>`, `<AppTabs>`, `<FilterBar>`.
- [ ] **Livrable 11** — 3 pages stub (`pages/index.vue`, `pages/mois.vue`, `pages/saisie.vue`) qui rendent juste leur titre. Vérifier que la nav tabs fonctionne.

✅ **Point de validation 2 :**
- Les 3 routes existent et naviguent
- Le store persiste : toggle manuel via DevTools (`useCaughtStore().toggle('fish', 1)`) survit à un refresh
- Les filtres globaux sont visibles dans le layout, leur state est partagé entre vues
- Les stats du header se mettent à jour quand on toggle

---

### Phase 3 — Vue Saisie initiale (M)

> Pivot du projet. Première vue à implémenter parce qu'elle valide tout le pipeline data → state → UI, et c'est la première qui sera utilisée (cold start de la copine).

- [ ] **Livrable 12** — Composant `<CritterCellMini>` : carte 92×92px avec ID, icône, nom, état caught/uncaught (silhouette). Toggle au clic sans toast.
- [ ] **Livrable 13** — Composant `<SetupGrid>` : grille 5 lignes × N colonnes, column-major (chunks de 5), scroll horizontal avec scroll-snap. Reçoit la liste de critters d'une catégorie, affiche en `<CritterCellMini>`.
- [ ] **Livrable 14** — Page `/saisie` : tabs (Poissons / Insectes / Sea), barre d'outils (compteur, search input, boutons Tout cocher / Tout décocher / Mode silhouettes / Export / Import).
- [ ] **Livrable 15** — Recherche : surligne les cellules matchant le terme (par nom FR ou EN), scrolle vers la première occurrence.
- [ ] **Livrable 16** — Modale Export/Import : composant `<DataModal>` avec textarea copiable, boutons "Copier" (clipboard primary, `execCommand` fallback), "Télécharger" (Blob fallback), "Appliquer" pour l'import. Réutilisable pour les 2 actions.

✅ **Point de validation 3 :**
- La copine peut faire son cold start de 154 bestioles depuis l'app, en regardant son Switch
- L'import du JSON exporté du prototype HTML reproduit exactement l'état (154/200)
- L'export depuis la nouvelle app donne un JSON re-importable
- Le scroll horizontal fonctionne sur mobile (380px de large)

---

### Phase 4 — Vue Aujourd'hui (M)

> La vue principale, celle qu'elle ouvrira en jouant.

- [ ] **Livrable 17** — Composant `<CritterCard>` : carte large (180-200px) avec image, badges (kind, urgent, new, rain), nom FR, EN sous-titre, méta (lieu, ombre, prix), strip 12 mois. Toggle au clic avec toast undo (5s).
- [ ] **Livrable 18** — Composant `<HeroNow>` : bloc gradient avec horloge live, titre "Maintenant", grille de cartes filtrées sur l'heure courante.
- [ ] **Livrable 19** — Composant `<LaterToday>` : sections groupées par heure de prochaine ouverture (uniquement les nouvelles ouvertures, pas les créneaux déjà ouverts à l'heure courante).
- [ ] **Livrable 20** — Page `/` : intègre `<HeroNow>` + `<LaterToday>`, applique les filtres globaux.

✅ **Point de validation 4 :**
- À l'heure courante, le bloc "Maintenant" affiche les bonnes bestioles (cross-check avec le prototype HTML)
- Les non-capturées sont en haut, les capturées en bas
- Le toast undo restaure correctement
- Le filtre "Pluie" affiche bien cœlacanthe + escargot uniquement

---

### Phase 5 — Vue Ce mois (S)

> Vue de planification mensuelle.

- [ ] **Livrable 21** — Composant `<MonthNav>` : bouton prev / titre mois / compteur / bouton next.
- [ ] **Livrable 22** — Composant `<UrgencyBlock>` : section masquée si vide, sinon grille des bestioles qui disparaissent fin du mois.
- [ ] **Livrable 23** — Composant `<NewBlock>` : section masquée si vide, sinon grille des nouveautés du mois.
- [ ] **Livrable 24** — Page `/mois` : intègre les blocs ci-dessus + grille complète du mois (tri : non-capturé d'abord, puis par catégorie, puis par ID).

✅ **Point de validation 5 :**
- Naviguer prev/next mois recalcule les sections
- Section "Disparaît bientôt" apparaît uniquement quand pertinent (généralement fin de mois calendaire courant)
- Le total du mois (X / Y) du header reflète la sélection

---

### Phase 6 — PWA & Polish (S)

> Finition installable, offline, animations.

- [ ] **Livrable 25** — Manifest PWA finalisé : icônes 192/512, screenshots, description FR.
- [ ] **Livrable 26** — Service worker `autoUpdate`, précache des routes + `critters.json` + icônes critères. Test offline réel (DevTools → Throttling → Offline).
- [ ] **Livrable 27** — Animations micro : transitions de vue (fade), apparition des cartes, pulse de l'horloge live, toast slide-in.
- [ ] **Livrable 28** — Page `/saisie` : ajouter un bouton "Reset complet" (avec double confirmation) pour repartir à zéro.
- [ ] **Livrable 29** — Test "vraie utilisation" : ta copine installe la PWA sur son téléphone, joue 30 minutes en l'ayant à côté. Récupérer feedback.

✅ **Point de validation 6 :**
- L'app est installable sur Chrome Android
- Fonctionne offline après 1ère ouverture
- Le bundle total est < 2 MB
- La copine valide l'expérience

---

## Livrables détaillés (récap par taille)

XS = < 1h. S = 1-3h. M = 3-8h. L = 1-2 jours. XL = >2 jours.

| # | Livrable | Phase | Taille |
|---|---|---|---|
| 1 | Setup Nuxt + modules + arbo | 1 | S |
| 2 | Script build-dataset.ts | 1 | M |
| 3 | Téléchargement icônes (intégré L2) | 1 | XS |
| 4 | Types TS | 1 | XS |
| 5 | CSS variables + fonts | 1 | XS |
| 6 | Store Pinia + persist | 2 | S |
| 7 | useCritters | 2 | S |
| 8 | useNow | 2 | XS |
| 9 | useFilters | 2 | XS |
| 10 | Layout + AppHeader + AppTabs + FilterBar | 2 | M |
| 11 | 3 pages stub | 2 | XS |
| 12 | CritterCellMini | 3 | S |
| 13 | SetupGrid (column-major scroll) | 3 | M |
| 14 | Page /saisie | 3 | S |
| 15 | Recherche dans saisie | 3 | XS |
| 16 | DataModal export/import | 3 | M |
| 17 | CritterCard (carte large) | 4 | M |
| 18 | HeroNow | 4 | S |
| 19 | LaterToday | 4 | M |
| 20 | Page / | 4 | XS |
| 21 | MonthNav | 5 | XS |
| 22 | UrgencyBlock | 5 | XS |
| 23 | NewBlock | 5 | XS |
| 24 | Page /mois | 5 | S |
| 25 | Manifest PWA finalisé | 6 | XS |
| 26 | Service worker + précache | 6 | S |
| 27 | Animations | 6 | S |
| 28 | Reset complet | 6 | XS |
| 29 | Test utilisateur | 6 | S |

**Estimation totale** : ~6-9 jours de travail effectif réparti sur les sessions Claude Code.

---

## Dépendances critiques

- **Phase 1** bloque tout (data + types).
- **Phase 2** bloque 3, 4, 5 (composables et store nécessaires partout).
- **Livrable 13 (SetupGrid)** est le plus risqué techniquement (column-major + scroll-snap + responsive). Si galère > 4h, isoler dans un POC HTML pur avant de porter en Vue.
- **Livrable 16 (DataModal)** est réutilisé en Phase 3, ne pas bâcler.
- **Phase 3 avant Phase 4** : la saisie initiale est nécessaire pour avoir un état réaliste lors du test de la vue Aujourd'hui.

---

## Garde-fous

- **Si la fidélité visuelle au prototype HTML s'éloigne** dès la Phase 2 (palette, fontes, shadows), refaire un point couleur/typo avant d'attaquer la Phase 3. Le prototype est la spec, pas une suggestion.
- **Ne pas activer le service worker en dev** — cache agressif, frustrant pour itérer. PWA réelle = uniquement build de prod.
- **Si on commence à vouloir des features V2** (carte des lieux, météo réelle, achievements Nook Miles, sync cloud, switch hémisphère, suivi musée) → STOP, V1 first. Noter l'idée dans `_reference/v2-ideas.md` et continuer.
- **Si une session Claude Code dérive vers du refacto prématuré**, recadrer sur le livrable courant. Le refacto vient après le test utilisateur de la Phase 6.
- **Si pnpm install dépasse 2 minutes** ou plante sur les peerDependencies de Nuxt 3, basculer sur `npm install` plutôt que de débugger pnpm.
