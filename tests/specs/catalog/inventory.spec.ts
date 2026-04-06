/**
 * inventory.spec.ts — Tests du catalogue produits
 * Créé le : 2026-04-05
 *
 * Contexte métier : Vérifie l'affichage et le tri des produits dans le catalogue Swag Labs.
 * La page inventaire est la principale zone de navigation de l'application.
 *
 * Couverture :
 * - Affichage du catalogue après connexion
 * - Nombre de produits attendu
 * - Tri alphabétique A→Z et Z→A
 * - Tri par prix croissant et décroissant
 * - Ajout d'un produit au panier depuis le catalogue (badge header)
 */

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../../pages/InventoryPage.page';
import { loginAs } from '../../helpers/auth.helper';
import { standardUser } from '../../fixtures/users';
import { sortOptions } from '../../fixtures/test-data';

test.describe('Catalogue produits @catalog', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    // Arrange — connexion et reset de l'état avant chaque test
    await loginAs(page, standardUser);
    inventoryPage = new InventoryPage(page);
    await inventoryPage.resetAppState();
  });

  test('affiche 6 produits après connexion', async () => {
    // Assert
    const count = await inventoryPage.getProductCount();
    expect(count).toBe(6);
  });

  test('tri des produits par nom A→Z', async () => {
    // Act
    await inventoryPage.sortBy(sortOptions.nameAZ);

    // Assert — le premier produit doit être le plus petit alphabétiquement
    const names = await inventoryPage.getProductNames();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  test('tri des produits par nom Z→A', async () => {
    // Act
    await inventoryPage.sortBy(sortOptions.nameZA);

    // Assert — l'ordre doit être inversé
    const names = await inventoryPage.getProductNames();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('tri des produits par prix croissant', async () => {
    // Act
    await inventoryPage.sortBy(sortOptions.priceLowHigh);

    // Assert — chaque prix doit être >= au précédent
    const prices = await inventoryPage.getProductPrices();
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
    }
  });

  test('tri des produits par prix décroissant', async () => {
    // Act
    await inventoryPage.sortBy(sortOptions.priceHighLow);

    // Assert — chaque prix doit être <= au précédent
    const prices = await inventoryPage.getProductPrices();
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i - 1]);
    }
  });

  test('ajout d\'un produit au panier met à jour le badge du header', async () => {
    // Act
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');

    // Assert — le badge doit afficher "1"
    const count = await inventoryPage.getCartCount();
    expect(count).toBe(1);
  });

  test('ajout de plusieurs produits incrémente correctement le badge', async () => {
    // Act
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');
    await inventoryPage.addToCartBySlug('sauce-labs-bike-light');

    // Assert
    const count = await inventoryPage.getCartCount();
    expect(count).toBe(2);
  });
});
