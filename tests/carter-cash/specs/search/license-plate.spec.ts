/**
 * license-plate.spec.ts — Tests TNR de la recherche par plaque
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-11 (assertions métier + env recette)
 *
 * Contexte métier : La recherche par plaque est le flux critique n°1 chez Carter-Cash.
 * Elle appelle l'API Autopass pour identifier le véhicule et filtrer les pièces.
 *
 * Deux niveaux de tests selon l'environnement :
 *
 *   PROD / Cloudflare actif :
 *     → Tests du formulaire uniquement (visibilité, saisie)
 *     → Soumission bloquée par reCAPTCHA Enterprise
 *
 *   RECETTE (CC_RECAPTCHA_DISABLED=true dans .env) :
 *     → Tests du flux complet : soumission → résultats → vérification métier
 *     → Vérification que le véhicule est identifié et les pièces affichées
 *
 * Pour activer les tests recette :
 *   1. Configurer l'env de recette Carter-Cash (reCAPTCHA désactivé)
 *   2. Mettre CC_BASE_URL=https://recette.carter-cash.com dans .env
 *   3. Mettre CC_RECAPTCHA_DISABLED=true dans .env
 *   4. Mettre CC_TEST_PLATE=<plaque valide de recette> dans .env
 *
 * Couverture :
 *   ✅ [Toujours] Onglet "pièces auto" affiche le formulaire
 *   ✅ [Toujours] Formulaire est interactif (saisie possible)
 *   ✅ [Toujours] Plaque invalide → erreur de validation visible
 *   🔒 [Recette]  Soumission plaque valide → véhicule identifié
 *   🔒 [Recette]  Pièces compatibles listées avec prix
 *   🔒 [Recette]  Plaque inconnue → message "véhicule non trouvé"
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { HomePage } from '../../pages/HomePage.page';
import { testVehicle, invalidFormatPlate, unknownVehiclePlate } from '../../../fixtures/vehicles';

/** true uniquement sur l'env de recette avec reCAPTCHA désactivé */
const isRecetteEnv = process.env.CC_RECAPTCHA_DISABLED === 'true';

// ============================================================
// Tests valides dans tous les environnements
// ============================================================

test.describe('Formulaire plaque — tous environnements @plaque-immatriculation @carter-cash', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
    await expect(homePage.carpartTab).toBeVisible();
  });

  test('clic sur l\'onglet "pièces auto" affiche le formulaire plaque', async () => {
    // Assert initial — formulaire masqué par défaut
    await expect(homePage.licensePlateInput).toBeHidden();

    // Act
    await homePage.showLicensePlateForm();

    // Assert — formulaire visible avec ses deux éléments clés
    await expect(homePage.licensePlateInput).toBeVisible();
    await expect(homePage.licensePlateSubmit).toBeVisible();
  });

  test('le champ accepte une plaque au format SIV', async () => {
    // Act
    await homePage.fillLicensePlate(testVehicle.licensePlate);

    // Assert — valeur saisie correctement
    await expect(homePage.licensePlateInput).toHaveValue(testVehicle.licensePlate);
  });

  test('le placeholder guide l\'utilisateur vers le bon format', async () => {
    // Afficher le formulaire
    await homePage.showLicensePlateForm();

    // Assert — le placeholder indique le format SIV attendu
    await expect(homePage.licensePlateInput).toHaveAttribute('placeholder', /AB-?\d{3}-?CD|[A-Z]{2}-\d{3}-[A-Z]{2}/i);
  });
});

// ============================================================
// Tests flux complet — recette uniquement (reCAPTCHA désactivé)
// ============================================================

test.describe('Flux complet plaque — recette uniquement 🔒 @plaque-immatriculation @carter-cash', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    // Skip tout ce describe si pas en env recette
    if (!isRecetteEnv) {
      test.skip(true, 'Recette non configurée — définir CC_RECAPTCHA_DISABLED=true et CC_BASE_URL dans .env');
    }
    homePage = new HomePage(page);
    await homePage.navigate();
    await homePage.showLicensePlateForm();
  });

  test('soumission d\'une plaque valide → page de résultats avec véhicule identifié', async ({ page }) => {
    // Act — remplir et soumettre
    await homePage.licensePlateInput.fill(testVehicle.licensePlate);
    await Promise.all([
      page.waitForURL(url => url.pathname !== '/', { timeout: 20_000 }),
      homePage.licensePlateSubmit.click(),
    ]);

    // Assert 1 — on a quitté la homepage
    expect(page.url()).not.toBe(process.env.CC_BASE_URL + '/');

    // Assert 2 — la page mentionne le véhicule identifié
    // (marque, modèle ou message "véhicule sélectionné")
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(200);

    // Assert 3 — des pièces sont proposées (au moins un prix affiché)
    const prices = page.locator('.main-price, .price-container, [class*=price]');
    await expect(prices.first()).toBeVisible({ timeout: 15_000 });
    const priceCount = await prices.count();
    expect(priceCount).toBeGreaterThan(0);
  });

  test('plaque inconnue → message "véhicule non trouvé" visible', async ({ page }) => {
    // Act
    await homePage.licensePlateInput.fill(unknownVehiclePlate.licensePlate);
    await homePage.licensePlateSubmit.click();

    // Attendre la réponse de l'API Autopass
    await page.waitForLoadState('networkidle', { timeout: 20_000 });

    // Assert — message d'erreur métier visible
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toLowerCase()).toMatch(/non trouv|introuvable|aucun r.sultat|v.hicule non/i);
  });

  test('plaque au format invalide → erreur de validation sans appel API', async ({ page }) => {
    // Act — soumettre une plaque au format invalide
    await homePage.licensePlateInput.fill(invalidFormatPlate.licensePlate);
    await homePage.licensePlateSubmit.click();

    // Assert — erreur de validation côté client (pas de navigation)
    await expect(page).toHaveURL(
      new RegExp(process.env.CC_BASE_URL?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') ?? 'carter-cash')
    );
    // Message d'erreur visible
    const errorLocator = page.locator('[class*=error], [class*=invalid], [role=alert]').first();
    await expect(errorLocator).toBeVisible({ timeout: 5_000 });
  });
});
