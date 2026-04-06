/**
 * CartPage — Page Object pour la page panier
 * Créé le : 2026-04-05
 *
 * Contexte métier : Page intermédiaire entre le catalogue et le tunnel de commande.
 * Permet de revoir les articles sélectionnés, d'en supprimer, ou de procéder au checkout.
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class CartPage extends BasePage {
  readonly cartContainer: Locator;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);

    this.cartContainer = page.locator('[data-test="cart-contents-container"]');
    // Chaque ligne d'article dans le panier (saucedemo utilise "inventory-item" même dans le panier)
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  /**
   * Navigue directement vers la page panier.
   */
  async navigate(): Promise<void> {
    await this.page.goto('/cart.html');
    await expect(this.cartContainer).toBeVisible();
  }

  /**
   * Retourne le nombre d'articles dans le panier.
   */
  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /**
   * Retourne la liste des noms des articles présents dans le panier.
   */
  async getItemNames(): Promise<string[]> {
    return this.page.locator('[data-test="inventory-item-name"]').allTextContents();
  }

  /**
   * Supprime un article du panier par son slug produit.
   * @param productSlug — slug du produit (ex: 'sauce-labs-backpack')
   */
  async removeItem(productSlug: string): Promise<void> {
    const button = this.page.locator(`[data-test="remove-${productSlug}"]`);
    await button.click();
  }

  /**
   * Clique sur "Continue Shopping" pour retourner au catalogue.
   */
  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  /**
   * Procède au checkout — navigue vers l'étape 1 du tunnel de commande.
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
    await this.page.waitForURL('**/checkout-step-one.html');
  }
}
