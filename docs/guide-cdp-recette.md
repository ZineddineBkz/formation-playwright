# Guide — Lancer les tests Playwright en mode CDP (Chrome réel)

Créé le : 2026-04-12
Auteur : QA Automaticien Carter-Cash

---

## Pourquoi le mode CDP ?

Carter-Cash utilise **Cloudflare** en production et **reCAPTCHA Enterprise v3**
sur ses formulaires critiques. Ces protections bloquent les navigateurs
automatisés classiques (Playwright headless).

La solution : **connecter Playwright à ton vrai Chrome** via le protocole CDP
(Chrome DevTools Protocol). Playwright contrôle ton navigateur réel — Google
voit un utilisateur légitime avec un vrai historique et de vrais cookies.

---

## Étape 1 — Prérequis

- Google Chrome installé (pas Chromium, pas Edge — le vrai Chrome)
- Node.js ≥ 18 installé
- Le projet cloné et les dépendances installées :

```bash
npm install
```

---

## Étape 2 — Lancer Chrome en mode débogage distant

### Windows

Ouvrir un terminal et lancer cette commande :

```cmd
"C:\Program Files\Google\Chrome\Application\chrome.exe" ^
  --remote-debugging-port=9222 ^
  --user-data-dir="C:\chrome-debug"
```

> **Pourquoi `--user-data-dir` ?**
> Chrome refuse le mode CDP sur un profil déjà ouvert.
> Ce dossier `C:\chrome-debug` est un profil dédié aux tests — séparé de ton profil perso.

### Mac

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir="/tmp/chrome-debug"
```

### Linux

```bash
google-chrome \
  --remote-debugging-port=9222 \
  --user-data-dir="/tmp/chrome-debug"
```

---

## Étape 3 — Vérifier que CDP est actif

Dans ton navigateur habituel (ou dans le Chrome de debug), ouvrir :

```
http://localhost:9222/json/version
```

Tu dois voir une réponse JSON avec `"Browser": "Chrome/..."`.
Si la page ne répond pas, Chrome n'est pas lancé avec CDP.

---

## Étape 4 — Naviguer sur le site cible et passer Cloudflare

Dans **le Chrome lancé au step 2** (port 9222) :

1. Aller sur `https://www.carter-cash.com`
2. Passer le challenge Cloudflare si présent (clic sur "Je ne suis pas un robot" ou attente)
3. Rester sur la page — ne pas fermer Chrome

> Playwright va créer de **nouveaux onglets** dans ce Chrome, en héritant
> de tes cookies et de ta session Cloudflare. Tu n'as pas besoin d'être connecté.

---

## Étape 5 — Configurer les variables d'environnement

Copier le fichier d'exemple et le remplir :

```bash
# Pour la production (tests sans login)
cp .env.example .env
```

Contenu minimal du `.env` pour les tests sans login :

```env
CC_BASE_URL=https://www.carter-cash.com
SLOW_MO=500
```

Pour l'environnement de recette (voir section "Recommandations équipe Dev") :

```bash
cp .env.recette.example .env
```

---

## Étape 6 — Lancer les tests

### Commande de base

```bash
npx playwright test --config=playwright.cdp.config.ts
```

### Avec ralenti (recommandé pour comprendre le flux visuellement)

```bash
# Windows CMD
set SLOW_MO=1000 && npx playwright test --config=playwright.cdp.config.ts

# Windows PowerShell
$env:SLOW_MO=1000; npx playwright test --config=playwright.cdp.config.ts

# Mac / Linux
SLOW_MO=1000 npx playwright test --config=playwright.cdp.config.ts
```

### Cibler un seul fichier de test

```bash
npx playwright test --config=playwright.cdp.config.ts tests/carter-cash/specs/store/store-change.spec.ts
```

### Cibler un seul test par nom

```bash
npx playwright test --config=playwright.cdp.config.ts --grep="magasin"
npx playwright test --config=playwright.cdp.config.ts --grep="plaque"
npx playwright test --config=playwright.cdp.config.ts --grep="pneu"
```

### Afficher le rapport HTML après exécution

```bash
npx playwright show-report
```

---

## Étape 7 — Lire les résultats

Les artefacts générés après chaque run :

| Artefact | Emplacement | Contenu |
|---|---|---|
| Screenshots | `playwright-report/` | Capture à chaque action |
| Vidéos | `playwright-report/` | Replay complet du test |
| Traces | `playwright-report/` | Timeline + réseau + DOM |
| Rapport HTML | `playwright-report/index.html` | Vue synthétique |

Pour rejouer une trace en détail :

```bash
npx playwright show-trace playwright-report/traces/<nom-du-test>.zip
```

---

## Commandes de référence rapide

```bash
# Lancer tous les tests CDP
npx playwright test --config=playwright.cdp.config.ts

# Lancer en slow-mo (1 seconde entre chaque action)
set SLOW_MO=1000 && npx playwright test --config=playwright.cdp.config.ts

# Lancer uniquement les tests magasin
npx playwright test --config=playwright.cdp.config.ts --grep="@magasin"

# Lancer uniquement les tests plaque
npx playwright test --config=playwright.cdp.config.ts --grep="@plaque"

# Voir le rapport
npx playwright show-report
```

---

## Recommandations à transmettre à l'équipe Dev Carter-Cash

### Objet : Désactivation du reCAPTCHA sur l'environnement de recette

---

Bonjour,

Dans le cadre de la mise en place des tests automatisés (TNR), nous avons besoin
que l'environnement de **recette** soit configuré pour les tests end-to-end.

**Problème actuel :**
Le formulaire de recherche par plaque d'immatriculation utilise reCAPTCHA
Enterprise v3. Cette protection bloque les soumissions automatisées,
y compris les tests d'intégration.

En production, nous utilisons une technique de contournement (connexion CDP
au vrai Chrome) mais cette approche n'est pas viable en CI/CD.

**Ce que nous demandons :**

1. **Désactiver reCAPTCHA sur l'env de recette** — ou utiliser la clé de test
   officielle Google qui accepte toujours les soumissions :
   - Clé de test site : `6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI`
   - Clé de test secret : `6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ9ebrD15`
   - Ces clés sont publiques, documentées par Google, et n'ont aucun impact sécurité sur recette.
   - Source : https://developers.google.com/recaptcha/docs/faq

2. **Confirmer une URL de recette stable** — pour pointer `CC_BASE_URL` vers
   l'environnement de recette dans notre pipeline CI.

3. **Fournir des identifiants de test** — un compte recette valide pour tester
   le tunnel d'achat (login, panier, commande).

4. **Fournir une plaque de test** — une plaque fictive référencée dans la base
   de données de recette et reconnue par l'API Autopass, pour valider
   le flux complet de recherche par véhicule.

**Notre configuration actuelle** (fichier `.env.recette`) :

```env
CC_BASE_URL=https://recette.carter-cash.com
CC_RECAPTCHA_DISABLED=true     # indique à nos tests que le captcha est off
CC_TEST_EMAIL=                 # à compléter
CC_TEST_PASSWORD=              # à compléter
CC_TEST_PLATE=                 # plaque fictive de recette
CC_TEST_PLATE_BRAND=           # marque attendue (ex: RENAULT)
```

**Impact si non configuré :**
Les tests du flux complet (soumission plaque → résultats véhicule) ne peuvent
pas être automatisés. Seuls les tests de formulaire (visibilité, saisie) sont
exécutables. La couverture TNR reste partielle.

Merci,
L'équipe QA

---

## Résumé des variables d'environnement

| Variable | Obligatoire | Description |
|---|---|---|
| `CC_BASE_URL` | Oui | URL du site (ex: `https://www.carter-cash.com`) |
| `SLOW_MO` | Non | Délai en ms entre chaque action (défaut: 0) |
| `CC_TEST_EMAIL` | Tests login | Email du compte de test |
| `CC_TEST_PASSWORD` | Tests login | Mot de passe du compte de test |
| `CC_RECAPTCHA_DISABLED` | Env recette | Mettre `true` si reCAPTCHA désactivé |
| `CC_TEST_PLATE` | Tests plaque | Plaque fictive valide en recette |
| `CC_TEST_PLATE_BRAND` | Tests plaque | Marque attendue dans les résultats |
| `CC_TEST_PRODUCT_URL` | Tests panier | URL directe d'une fiche produit de recette |
