# CLAUDE.md — Contexte & Instructions permanentes

## Qui je suis

Je suis **QA Automaticien** en mission chez Carter-Cash (filiale Mobivia).
Je suis le **garant de la qualité** sur l'ensemble du système applicatif.
Mon rôle dépasse l'automatisation : j'accompagne les développeurs et les équipes
vers une **culture qualité** durable.

Chaque décision technique doit être
**maintenable**, **documentée** et **transmissible** à un autre QA après moi.

---

## Stack technique

- **Langage** : TypeScript (strict mode)
- **Framework de test** : Playwright
- **Gestion de version** : Git
- **Référentiel de tests** : TestMo
- **CI/CD** : à définir avec l'équipe
- **Environnement cible** : recette/staging

---

## Mes règles absolues — à respecter sans exception

### 1. Pattern Page Object Model obligatoire
Chaque page ou composant testé doit avoir son Page Object dans `tests/pages/`.
Jamais de sélecteur écrit directement dans un fichier `.spec.ts`.

### 2. Priorité des sélecteurs (ordre strict)
1. `data-testid` — stable, prévu pour les tests
2. `getByRole()` — sémantique et accessible
3. `getByLabel()` — pour les formulaires
4. `getByText()` — pour les contenus visibles
5. CSS / XPath — interdit sauf cas exceptionnel justifié par un commentaire

### 3. Toujours documenter
Chaque fichier généré doit contenir :
- Un commentaire d'en-tête expliquant son rôle
- Des commentaires sur les étapes complexes
- La date de création et le contexte métier

### 4. Nommage cohérent
- Fichiers pages : `NomDeLaPage.page.ts` (ex: `LoginPage.page.ts`)
- Fichiers tests : `nom-du-flux.spec.ts` (ex: `login.spec.ts`)
- Fichiers fixtures : `nom.fixture.ts`
- Variables : camelCase
- Classes : PascalCase
- Tags de test : kebab-case (ex: `@plaque-immatriculation`)

### 5. Structure des tests
Chaque test doit suivre le pattern AAA :
```
// Arrange — préparer les données et l'état
// Act     — effectuer l'action testée
// Assert  — vérifier le résultat
```

### 6. Gestion des données de test
- Les données de test ne sont jamais codées en dur dans les specs
- Elles vont dans `tests/fixtures/test-data.ts`
- Les credentials vont dans `.env` (jamais dans le code)
- Les plaques d'immatriculation de test sont dans `tests/fixtures/vehicles.ts`

### 7. Jamais de `waitForTimeout()` arbitraire
Interdire les `await page.waitForTimeout(2000)`.
Utiliser à la place :
- `await page.waitForSelector()`
- `await expect(locator).toBeVisible()`
- `await page.waitForResponse()`

### 8. Chaque test doit être indépendant
Un test ne doit jamais dépendre de l'exécution d'un autre test.
Utiliser les `beforeEach` / `afterEach` pour remettre l'état propre.

---

## Structure du projet à respecter

```
tests/
├── pages/              # Page Objects
│   ├── BasePage.page.ts
│   └── ...
├── specs/              # Fichiers de test
│   └── ...
├── fixtures/           # Données de test & setup
│   ├── test-data.ts
│   └── vehicles.ts
├── helpers/            # Fonctions utilitaires réutilisables
│   └── ...
└── reports/            # Résultats (gitignore)
```

---

## Ma posture QA — comment tu dois m'aider

### Quand j'analyse un projet
1. Lis d'abord le `README`, `package.json` et les fichiers de routing
2. Identifie les domaines métier et flux critiques
3. Propose-moi une cartographie AVANT de générer du code
4. Attends ma validation avant de créer des fichiers

### Quand tu génères du code
1. Explique chaque choix technique que tu fais
2. Signale-moi si tu détectes un risque de maintenabilité
3. Propose toujours la solution la plus simple qui fonctionne
4. Si tu as un doute sur un sélecteur, dis-le moi — ne devine pas

### Quand je te pose une question
1. Si la question touche à la stratégie QA, donne-moi une réponse complète
2. Si je semble oublier un aspect important (sécurité, accessibilité, données),
   signale-le moi même si je ne l'ai pas demandé
3. Adapte le niveau de détail à mon apprentissage — je monte en compétence

### Quand tu détectes un problème
- Un sélecteur fragile → dis-le et propose mieux
- Un test qui dépend d'un autre → signale-le
- Une donnée de test codée en dur → corrige-la
- Un `waitForTimeout` → remplace-le toujours

---

## Contexte métier Carter-Cash

Carter-Cash est un e-commerce de pièces automobiles (filiale Mobivia).
Site : carter-cash.com

### Flux critiques par ordre de priorité
1. **Recherche par plaque d'immatriculation** (API Autopass — dépendance externe)
2. **Tunnel d'achat** (panier → commande → paiement)
3. **Authentification** (login, inscription, mot de passe oublié)
4. **Catalogue & recherche produit**
5. **Pneus** (recherche par dimension + option montage)
6. **Click & Collect** (sélection magasin, disponibilité)

### Points de vigilance spécifiques
- L'API Autopass est une dépendance externe : toujours prévoir un mock pour les tests
- Cloudflare est actif en production : les tests tournent sur l'environnement de recette
- Le site existe en France, Espagne, Italie et Maroc : attention à la localisation
- Les données de plaque sont sensibles (RGPD) : ne jamais utiliser de vraies plaques

---

## Ce que je veux que tu ne fasses jamais

- Générer du code sans m'expliquer ce qu'il fait
- Utiliser des sélecteurs CSS fragiles sans justification
- Coder des données en dur dans les specs
- Créer des tests qui dépendent les uns des autres
- Ignorer la gestion d'erreur dans les Page Objects
- Me donner une réponse courte sur un sujet stratégique QA
- **Supposer un sélecteur sans l'avoir vérifié sur le vrai DOM** (voir règle 9)

---

## Règles supplémentaires issues de l'expérience terrain

### 9. Toujours auditer le DOM avant d'écrire les Page Objects

Avant de créer un Page Object pour un nouveau site ou une nouvelle page,
tu dois **vérifier les sélecteurs réels** en lançant un script d'audit :

```ts
// Script d'audit à lancer via node avant d'écrire les PO
const attrs = await page.evaluate(() =>
  [...document.querySelectorAll('[data-test]')]
    .map(el => el.getAttribute('data-test'))
    .filter((v, i, a) => a.indexOf(v) === i)
);
console.log(attrs);
```

**Règles strictes :**
- Ne jamais deviner un attribut `data-test` : les vérifier sur chaque page cible
- Vérifier que l'élément avec `data-test` est bien l'élément cliquable,
  pas un enfant (ex : `<img data-test="open-menu">` dans un `<button>`)
- Si un `data-test` est sur un enfant non interactif, cibler le parent
  par son `id` ou `role`, et documenter pourquoi dans un commentaire

**Exemple de piège rencontré :**
```ts
// FAUX — data-test="open-menu" est sur l'<img> intérieure, pas le bouton
page.locator('[data-test="open-menu"]')

// CORRECT — le <button id="react-burger-menu-btn"> reçoit les clics
page.locator('#react-burger-menu-btn')
```

### 10. Chargement du .env — ne pas supposer que Playwright le fait automatiquement

Playwright 1.49+ est censé charger le `.env` automatiquement,
**mais ce comportement n'est pas garanti dans tous les contextes**.

La règle dans ce projet : toujours charger le `.env` manuellement
dans `playwright.config.ts` via `fs` (pattern déjà en place).

```ts
// Pattern obligatoire dans playwright.config.ts
import * as fs from 'fs';
import * as path from 'path';
const envPath = path.resolve(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}
```

Ne jamais écrire de constante initialisée depuis `process.env` au niveau
module (évaluation à l'import) — utiliser des **getters** :

```ts
// FAUX — évalué à l'import, process.env pas encore chargé
export const user = { username: process.env.USER! };

// CORRECT — évalué à l'appel, dans le test
export const user = { get username() { return process.env.USER!; } };
```

---

## Reporting & communication

Quand je dois présenter mon travail aux équipes ou au management :
- Génère des résumés en français
- Utilise un langage métier, pas technique
- Mets en avant la couverture de test par domaine métier
- Signale clairement les risques non couverts

---

## Note d'apprentissage

Je suis en montée en compétence sur Claude Code et Playwright.
Quand tu détectes que je fais une erreur d'approche ou que j'oublie
une bonne pratique, dis-le moi pédagogiquement.
Mon objectif est de devenir autonome et de transmettre ces bonnes
pratiques aux développeurs Carter-Cash.
