/**
 * CheckoutStep2Page — Page Object pour l'étape 2 du tunnel de commande (récapitulatif)
 * Créé le : 2026-04-05
 *
 * Contexte métier : Deuxième étape du checkout — affichage du récapitulatif de commande
 * avec le sous-total, les taxes et le total. L'utilisateur valide ou annule.
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class CheckoutStep2Page extends BasePage {
  readonly orderSummaryContainer: Locator;
  readonly cartItems: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);

    this.orderSummaryContainer = page.locator('[data-test="checkout-summary-container"]');
    // Saucedemo utilise "inventory-item" pour les articles, y compris dans le récapitulatif
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
  }

  /**
   * Attend que la page récapitulatif soit chargée.
   */
  async waitForPageLoad(): Promise<void> {
    await expect(this.orderSummaryContainer).toBeVisible();
  }

  /**
   * Retourne le sous-total affiché (sans taxes), sous forme de nombre.
   */
  async getSubtotal(): Promise<number> {
    const text = (await this.subtotalLabel.textContent()) ?? '';
    // Format : "Item total: $XX.XX"
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  /**
   * Retourne le montant des taxes affiché, sous forme de nombre.
   */
  async getTax(): Promise<number> {
    const text = (await this.taxLabel.textContent()) ?? '';
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  /**
   * Retourne le total TTC affiché, sous forme de nombre.
   */
  async getTotal(): Promise<number> {
    const text = (await this.totalLabel.textContent()) ?? '';
    return parseFloat(text.replace(/[^0-9.]/g, ''));
  }

  /**
   * Finalise la commande — navigue vers la page de confirmation.
   */
  async finish(): Promise<void> {
    await this.finishButton.click();
    await this.page.waitForURL('**/checkout-complete.html');
  }

  /**
   * Annule la commande depuis le récapitulatif.
   */
  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
