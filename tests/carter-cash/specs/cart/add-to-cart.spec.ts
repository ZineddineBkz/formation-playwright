/**
 * add-to-cart.spec.ts — Tests d'ajout au panier Carter-Cash
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-12 (audit DOM réel + fixture CDP)
 *
 * Contexte métier : L'ajout au panier est une étape clé du tunnel d'achat.
 * Après ajout, le lien "Voir mon panier" apparaît à côté du bouton.
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-12 sur fiche pneu :
 *   #add_to_cart_add      → bouton "Ajouter au panier" (button.detail.btn)
 *   #add_to_cart_quantity → select quantité
 *   a.see-cart            → lien "Voir mon panier" (visible après ajout)
 *   button.cart.toplink   → bouton panier dans le header
 *   ⚠️ Aucun data-test sur carter-cash.com
 *
 * Couverture TNR :
 *   ✅ Ajout d'un pneu → lien "Voir mon panier" apparaît
 *   ✅ Clic "Voir mon panier" → navigation vers /panier
 *   ✅ Ajout avec quantité 2 → bouton toujours présent
 *   ✅ Ajout avec option montage → confirmation visible
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { ProductDetailPage } from '../../pages/ProductDetailPage.page';

const BASE_URL = process.env.CC_BASE_URL ?? 'https://www.carter-cash.com';

/**
 * URL d'une fiche pneu stable — vérifiée par audit DOM le 2026-04-12.
 * Surchargeable via CC_TEST_PRODUCT_URL dans .env.
 */
const PRODUCT_URL = process.env.CC_TEST_PRODUCT_URL
  ?? `${BASE_URL}/pneus/p/205-55-r16-91V-361032-UNI08`;

test.describe('Ajout au panier @panier @carter-cash', () => {

  test('ajout d\'un pneu → le lien "Voir mon panier" apparaît', async ({ page }) => {
    // Arrange
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    const productPage = new ProductDetailPage(page);

    // Assert avant ajout — le lien "Voir mon panier" est caché
    await expect(productPage.viewCartLink).toBeHidden();
    await expect(productPage.addToCartButton).toBeVisible();

    // Act
    await productPage.addToCart();

    // Assert — le lien "Voir mon panier" est maintenant visible
    await expect(productPage.viewCartLink).toBeVisible();
    const linkText = await productPage.viewCartLink.textContent();
    expect(linkText?.toLowerCase()).toMatch(/panier/i);
  });

  test('clic sur "Voir mon panier" → navigation vers /panier', async ({ page }) => {
    // Arrange
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    const productPage = new ProductDetailPage(page);
    await productPage.addToCart();

    // Act
    await Promise.all([
      page.waitForURL(/panier|cart/i, { timeout: 15_000 }),
      productPage.goToCart(),
    ]);

    // Assert — on est sur la page panier
    expect(page.url()).toMatch(/panier|cart/i);
    console.log(`✅ Panier URL : ${page.url()}`);
  });

  test('ajout avec quantité 2 pneus → bouton toujours présent', async ({ page }) => {
    // Arrange
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    const productPage = new ProductDetailPage(page);

    // Act — sélectionner 2 et ajouter
    await productPage.addToCartWithQuantity(2);

    // Assert — confirmation visible
    await expect(productPage.viewCartLink).toBeVisible();
  });

  test('ajout avec option montage → confirmation visible', async ({ page }) => {
    // Arrange
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    const productPage = new ProductDetailPage(page);

    // Vérifier que l'option montage existe sur ce produit (spécifique aux pneus)
    const hasMounting = await productPage.tireMountingCheckbox.count() > 0;
    if (!hasMounting) {
      test.skip(true, 'Pas d\'option montage sur ce produit');
    }

    // Act — ajouter 4 pneus avec montage
    await productPage.addTireWithMounting(4);

    // Assert — confirmation visible
    await expect(productPage.viewCartLink).toBeVisible();
  });
});
