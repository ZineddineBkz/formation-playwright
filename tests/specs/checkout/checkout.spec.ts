/**
 * checkout.spec.ts — Tests du tunnel de commande complet
 * Créé le : 2026-04-05
 *
 * Contexte métier : Flux de conversion principal de Swag Labs.
 * Couvre le parcours complet panier → informations → récapitulatif → confirmation,
 * ainsi que les cas d'erreur de validation du formulaire.
 *
 * Couverture :
 * - Flux complet de commande (happy path)
 * - Validation : prénom manquant
 * - Validation : nom manquant
 * - Validation : code postal manquant
 * - Annulation depuis l'étape 1 (retour panier)
 * - Vérification du total affiché à l'étape 2
 * - Page de confirmation après commande réussie
 */

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../../pages/InventoryPage.page';
import { CartPage } from '../../pages/CartPage.page';
import { CheckoutStep1Page } from '../../pages/CheckoutStep1Page.page';
import { CheckoutStep2Page } from '../../pages/CheckoutStep2Page.page';
import { CheckoutCompletePage } from '../../pages/CheckoutCompletePage.page';
import { loginAs } from '../../helpers/auth.helper';
import { standardUser } from '../../fixtures/users';
import {
  validShippingInfo,
  missingPostalCode,
  products,
} from '../../fixtures/test-data';

test.describe('Tunnel de commande @checkout', () => {
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;
  let checkoutStep1: CheckoutStep1Page;
  let checkoutStep2: CheckoutStep2Page;
  let checkoutComplete: CheckoutCompletePage;

  test.beforeEach(async ({ page }) => {
    // Arrange — connexion, reset de l'état, ajout d'un article au panier
    await loginAs(page, standardUser);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    checkoutStep1 = new CheckoutStep1Page(page);
    checkoutStep2 = new CheckoutStep2Page(page);
    checkoutComplete = new CheckoutCompletePage(page);

    await inventoryPage.resetAppState();
    await inventoryPage.addToCartBySlug('sauce-labs-backpack');
    await cartPage.navigate();
    await cartPage.proceedToCheckout();
  });

  test('flux complet — commande passée avec succès', async ({ page }) => {
    // Arrange — formulaire valide
    await checkoutStep1.fillShippingInfo(validShippingInfo);

    // Act — étape 1 → étape 2 → confirmation
    await checkoutStep1.continue();
    await checkoutStep2.waitForPageLoad();
    await checkoutStep2.finish();

    // Assert — page de confirmation visible
    await expect(page).toHaveURL(/checkout-complete\.html/);
    const header = await checkoutComplete.getConfirmationHeader();
    expect(header).toContain('Thank you for your order');
  });

  test('erreur si le prénom est manquant', async () => {
    // Arrange — uniquement nom et code postal
    await checkoutStep1.fillShippingInfo({
      firstName: '',
      lastName: validShippingInfo.lastName,
      postalCode: validShippingInfo.postalCode,
    });

    // Act
    await checkoutStep1.continue();

    // Assert
    const error = await checkoutStep1.getErrorMessage();
    expect(error).toContain('First Name is required');
  });

  test('erreur si le nom est manquant', async () => {
    // Arrange
    await checkoutStep1.fillShippingInfo({
      firstName: validShippingInfo.firstName,
      lastName: '',
      postalCode: validShippingInfo.postalCode,
    });

    // Act
    await checkoutStep1.continue();

    // Assert
    const error = await checkoutStep1.getErrorMessage();
    expect(error).toContain('Last Name is required');
  });

  test('erreur si le code postal est manquant', async () => {
    // Arrange
    await checkoutStep1.fillShippingInfo(missingPostalCode);

    // Act
    await checkoutStep1.continue();

    // Assert
    const error = await checkoutStep1.getErrorMessage();
    expect(error).toContain('Postal Code is required');
  });

  test('annulation depuis l\'étape 1 ramène au panier', async ({ page }) => {
    // Act
    await checkoutStep1.cancel();

    // Assert
    await expect(page).toHaveURL(/cart\.html/);
  });

  test('le total à l\'étape 2 correspond au prix du produit + taxes', async () => {
    // Arrange
    await checkoutStep1.fillShippingInfo(validShippingInfo);
    await checkoutStep1.continue();
    await checkoutStep2.waitForPageLoad();

    // Act
    const subtotal = await checkoutStep2.getSubtotal();
    const tax = await checkoutStep2.getTax();
    const total = await checkoutStep2.getTotal();

    // Assert — le sous-total correspond au prix du backpack
    expect(subtotal).toBe(products.backpack.price);
    // Assert — total = sous-total + taxes (tolérance flottante)
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });
});
