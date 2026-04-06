# Git Workflow — Formation Playwright

Guide des commandes Git à répéter pour chaque nouvelle fonctionnalité.

---

## Schéma général

```
main (stable, toujours vert)
 └── feature/ma-fonctionnalite  ← tu travailles ici
      └── commits
           └── Pull Request → merge dans main
```

---

## 1. Avant de commencer une nouvelle fonctionnalité

Toujours partir d'un `main` à jour :

```bash
# 1. Aller sur main
git checkout main

# 2. Récupérer les dernières modifications depuis GitHub
git pull origin main

# 3. Créer et basculer sur une nouvelle branche
git checkout -b feature/nom-de-la-fonctionnalite
```

**Convention de nommage des branches :**

| Type | Exemple |
|---|---|
| Nouvelle fonctionnalité | `feature/login-page` |
| Correction de bug | `fix/selector-cart-item` |
| Amélioration technique | `chore/update-config` |

---

## 2. Pendant le développement

```bash
# Voir l'état de tes fichiers modifiés
git status

# Voir le détail des modifications
git diff

# Ajouter des fichiers spécifiques au commit
git add tests/pages/LoginPage.page.ts
git add tests/specs/auth/login.spec.ts

# Ou ajouter tous les fichiers modifiés (attention aux fichiers sensibles)
git add .

# Créer un commit
git commit -m "feat: ajouter le Page Object LoginPage"
```

**Convention des messages de commit :**

| Préfixe | Quand l'utiliser |
|---|---|
| `feat:` | Nouvelle fonctionnalité |
| `fix:` | Correction de bug |
| `test:` | Ajout ou modification de tests |
| `chore:` | Config, dépendances, outillage |
| `docs:` | Documentation |
| `refactor:` | Refactoring sans changement de comportement |

---

## 3. Pousser la branche sur GitHub

```bash
# Premier push de la branche (crée la branche sur GitHub)
git push -u origin feature/nom-de-la-fonctionnalite

# Les fois suivantes (si tu fais plusieurs commits sur la même branche)
git push
```

---

## 4. Créer la Pull Request sur GitHub

1. Aller sur **github.com/**/formation-playwright**
2. Cliquer sur **"Compare & pull request"** (bannière jaune)
3. Vérifier :
   - **base** : `main`
   - **compare** : ta branche
4. Rédiger un titre clair
5. Cliquer **"Create pull request"**
6. Vérifier que les tests passent (CI si configurée)
7. Cliquer **"Merge pull request"** → **"Confirm merge"**

---

## 5. Après le merge — nettoyer

```bash
# Revenir sur main
git checkout main

# Récupérer le merge depuis GitHub
git pull origin main

# Supprimer la branche locale (elle est mergée, plus besoin)
git branch -d feature/nom-de-la-fonctionnalite
```

---

## Commandes utiles au quotidien

```bash
# Voir toutes les branches (locale + remote)
git branch -a

# Voir l'historique des commits
git log --oneline

# Voir sur quelle branche tu es
git branch

# Annuler les modifications d'un fichier (avant commit)
git restore nom-du-fichier.ts

# Voir la différence entre ta branche et main
git diff main
```

---

## Résumé — les 5 commandes du quotidien

```bash
git checkout -b feature/xxx   # 1. Créer une branche
git add .                     # 2. Préparer les fichiers
git commit -m "feat: xxx"     # 3. Sauvegarder
git push -u origin feature/xxx # 4. Envoyer sur GitHub
git checkout main && git pull  # 5. Revenir sur main à jour
```
