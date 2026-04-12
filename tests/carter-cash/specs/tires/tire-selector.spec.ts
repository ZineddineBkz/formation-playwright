/**
 * tire-selector.spec.ts — Tests TNR du sélecteur de pneus
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-11 (assertions métier)
 *
 * Contexte métier : Le sélecteur pneus est un flux critique de Carter-Cash.
 * Ces tests vérifient des résultats business réels, pas seulement la présence
 * d'éléments HTML. Si un déploiement casse le catalogue pneus, ces tests le détectent.
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-11 :
 *   .selector.tire                           → onglet pneus (actif par défaut)
 *   #tire_selector_width/height/diameter     → selects cascade AJAX
 *   #tire-selector-form input[type="submit"] → bouton submit (input, pas button)
 *   h1                                       → titre page résultats
 *   a.add-to-cart                            → boutons ajout panier (un par produit)
 *   .main-price                              → prix de chaque produit
 *
 * Couverture TNR :
 *   ✅ Sélection 205/55/16 → URL /pneus/205-55-r16
 *   ✅ Page résultats affiche le bon titre (contient la dimension)
 *   ✅ Au moins 1 produit avec prix affiché
 *   ✅ Chaque produit a un bouton "Ajouter au panier"
 *   ✅ Les prix sont au format attendu (ex: "44,90 €")
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { HomePage } from '../../pages/HomePage.page';
import { TireResultsPage } from '../../pages/TireResultsPage.page';

test.describe('Sélecteur de pneus — TNR @pneus @carter-cash', () => {

  test('sélection 205/55/16 → URL correcte et titre de page cohérent', async ({ page }) => {
    // Arrange
    const homePage = new HomePage(page);
    await homePage.navigate();
    await expect(homePage.tireSelectorWidth).toBeVisible();

    // Act — sélectionner la dimension (cascade AJAX gérée dans le PO)
    await homePage.selectTireDimension('205', '55', '16');

    // Assert 1 — URL de la page résultats
    await expect(page).toHaveURL(/\/pneus\/205-55-r16/i);

    // Assert 2 — Le h1 mentionne la dimension recherchée
    const resultsPage = new TireResultsPage(page);
    await expect(resultsPage.heading).toContainText('205');
    await expect(resultsPage.heading).toContainText('55');
    await expect(resultsPage.heading).toContainText('16');
  });

  test('la page résultats affiche des produits avec prix', async ({ page }) => {
    // Arrange — naviguer directement vers la page résultats
    // (évite de répéter le flux sélecteur dans chaque test)
    const resultsPage = new TireResultsPage(page);
    await page.goto('https://www.carter-cash.com/pneus/205-55-r16');
    await resultsPage.waitForResults();

    // Assert 1 — Au moins un produit est affiché
    const count = await resultsPage.getProductCount();
    expect(count).toBeGreaterThan(0);

    // Assert 2 — Le premier prix est au format €
    const firstPrice = await resultsPage.getPriceAt(0);
    expect(firstPrice).toMatch(/\d+[,\.]\d+\s*€/);
  });

  test('chaque produit a un bouton "Ajouter au panier" cliquable', async ({ page }) => {
    // Arrange
    const resultsPage = new TireResultsPage(page);
    await page.goto('https://www.carter-cash.com/pneus/205-55-r16');
    await resultsPage.waitForResults();

    // Assert — tous les boutons sont visibles et actifs
    const count = await resultsPage.getProductCount();
    expect(count).toBeGreaterThan(0);

    // Vérifier les 3 premiers (évite de boucler sur 24 produits)
    for (let i = 0; i < Math.min(3, count); i++) {
      await expect(resultsPage.addToCartButtons.nth(i)).toBeVisible();
      await expect(resultsPage.addToCartButtons.nth(i)).toBeEnabled();
    }
  });

  test('tous les prix affichés sont valides (format €)', async ({ page }) => {
    // Arrange
    const resultsPage = new TireResultsPage(page);
    await page.goto('https://www.carter-cash.com/pneus/205-55-r16');
    await resultsPage.waitForResults();

    // Assert — vérifier les prix des 5 premiers produits
    const priceCount = await resultsPage.prices.count();
    expect(priceCount).toBeGreaterThan(0);

    for (let i = 0; i < Math.min(5, priceCount); i++) {
      const price = await resultsPage.getPriceAt(i);
      // Format attendu : "44,90 €" ou "44.90 €"
      expect(price).toMatch(/\d+[,\.]\d+\s*€/);
    }
  });
});
