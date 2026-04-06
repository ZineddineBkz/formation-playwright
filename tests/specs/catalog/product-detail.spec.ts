/**
 * product-detail.spec.ts — Tests de la fiche produit
 * Créé le : 2026-04-05
 *
 * Contexte métier : Vérifie l'affichage et les interactions sur la page de détail
 * d'un produit. Point d'entrée alternatif pour l'ajout au panier.
 *
 * Couverture :
 * - Navigation vers la fiche produit depuis le catalogue
 * - Affichage du nom et du prix corrects
 * - Ajout au panier depuis la fiche (badge header mis à jour)
 * - Retour au catalogue via "Back to products"
 */

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../../pages/InventoryPage.page';
import { ProductDetailPage } from '../../pages/ProductDetailPage.page';
import { loginAs } from '../../helpers/auth.helper';
import { standardUser } from '../../fixtures/users';
import { products } from '../../fixtures/test-data';

test.describe('Fiche produit @catalog', () => {
  let inventoryPage: InventoryPage;
  let productDetailPage: ProductDetailPage;

  test.beforeEach(async ({ page }) => {
    // Arrange — connexion, reset, puis navigation vers le catalogue
    await loginAs(page, standardUser);
    inventoryPage = new InventoryPage(page);
    productDetailPage = new ProductDetailPage(page);
    await inventoryPage.resetAppState();
  });

  test('navigation vers la fiche du Sauce Labs Backpack', async ({ page }) => {
    // Act
    await inventoryPage.clickOnProduct(products.backpack.name);

    // Assert — l'URL contient l'identifiant de la fiche produit
    await expect(page).toHaveURL(/inventory-item\.html/);
  });

  test('la fiche affiche le nom correct du produit', async () => {
    // Act
    await inventoryPage.clickOnProduct(products.backpack.name);

    // Assert
    const name = await productDetailPage.getName();
    expect(name).toBe(products.backpack.name);
  });

  test('la fiche affiche le prix correct du produit', async () => {
    // Act
    await inventoryPage.clickOnProduct(products.backpack.name);

    // Assert
    const price = await productDetailPage.getPrice();
    expect(price).toBe(products.backpack.price);
  });

  test('ajout au panier depuis la fiche met à jour le badge', async () => {
    // Arrange
    await inventoryPage.clickOnProduct(products.backpack.name);

    // Act
    await productDetailPage.addToCart();

    // Assert
    const count = await productDetailPage.getCartCount();
    expect(count).toBe(1);
  });

  test('retour au catalogue via le bouton "Back to products"', async ({ page }) => {
    // Arrange
    await inventoryPage.clickOnProduct(products.backpack.name);

    // Act
    await productDetailPage.goBackToInventory();

    // Assert
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.waitForPageLoad();
  });
});
