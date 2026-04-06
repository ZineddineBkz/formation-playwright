/**
 * cart.spec.ts — Tests du panier
 * Créé le : 2026-04-05
 *
 * Contexte métier : Vérifie les interactions avec le panier avant le passage en caisse.
 * Le panier est l'étape intermédiaire critique entre la navigation et la conversion.
 *
 * Couverture :
 * - Accès au panier via l'icône header
 * - Panier vide par défaut après reset
 * - Produit ajouté visible dans le panier
 * - Suppression d'un article du panier
 * - Retour au catalogue via "Continue Shopping"
 * - Accès au checkout depuis le panier
 */

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../../pages/InventoryPage.page';
import { CartPage } from '../../pages/CartPage.page';
import { loginAs } from '../../helpers/auth.helper';
import { standardUser } from '../../fixtures/users';
import { products } from '../../fixtures/test-data';

test.describe('Panier @cart', () => {
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    // Arrange — connexion et reset de l'état (panier vide garanti)
    await loginAs(page, standardUser);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    await inventoryPage.resetAppState();
  });

  test('le panier est vide après reset', async () => {
    // Act
    await cartPage.navigate();

    // Assert
    const count = await cartPage.getItemCount();
    expect(count).toBe(0);
  });

  test('un produit ajouté apparaît dans le panier', async () => {
    // Arrange
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');

    // Act
    await cartPage.navigate();

    // Assert
    const names = await cartPage.getItemNames();
    expect(names).toContain(products.backpack.name);
  });

  test('plusieurs produits ajoutés apparaissent tous dans le panier', async () => {
    // Arrange
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');
    await inventoryPage.addToCartBySlug('sauce-labs-bike-light');

    // Act
    await cartPage.navigate();

    // Assert
    const count = await cartPage.getItemCount();
    expect(count).toBe(2);
  });

  test('suppression d\'un article depuis le panier', async ({ page }) => {
    // Arrange
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');
    await cartPage.navigate();

    // Act
    await cartPage.removeItem('sauce-labs-backpack');

    // Assert — panier vide, badge disparu
    const count = await cartPage.getItemCount();
    expect(count).toBe(0);
    await expect(page.locator('[data-test="shopping-cart-badge"]')).not.toBeVisible();
  });

  test('le bouton "Continue Shopping" ramène au catalogue', async ({ page }) => {
    // Arrange
    await cartPage.navigate();

    // Act
    await cartPage.continueShopping();

    // Assert
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('le bouton Checkout mène à l\'étape 1 du tunnel', async ({ page }) => {
    // Arrange — au moins un article requis pour checkout
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');
    await cartPage.navigate();

    // Act
    await cartPage.proceedToCheckout();

    // Assert
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });
});
