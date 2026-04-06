/**
 * CheckoutCompletePage — Page Object pour la page de confirmation de commande
 * Créé le : 2026-04-05
 *
 * Contexte métier : Dernière étape du tunnel de commande.
 * Affiche un message de succès et propose de retourner au catalogue.
 * C'est l'assertion finale du flux de conversion.
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class CheckoutCompletePage extends BasePage {
  readonly confirmationHeader: Locator;
  readonly confirmationText: Locator;
  readonly backToProductsButton: Locator;
  readonly ponyExpressImage: Locator;

  constructor(page: Page) {
    super(page);

    // Titre principal : "Thank you for your order!"
    this.confirmationHeader = page.locator('[data-test="complete-header"]');
    // Texte secondaire de confirmation
    this.confirmationText = page.locator('[data-test="complete-text"]');
    this.backToProductsButton = page.locator('[data-test="back-to-products"]');
    // Image de confirmation (Pony Express)
    this.ponyExpressImage = page.locator('[data-test="pony-express"]');
  }

  /**
   * Retourne le texte du titre de confirmation.
   * Attendu : "Thank you for your order!"
   */
  async getConfirmationHeader(): Promise<string> {
    return (await this.confirmationHeader.textContent()) ?? '';
  }

  /**
   * Retourne au catalogue en cliquant sur "Back Home".
   */
  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
    await this.page.waitForURL('**/inventory.html');
  }
}
