/**
 * CheckoutStep1Page — Page Object pour l'étape 1 du tunnel de commande
 * Créé le : 2026-04-05
 *
 * Contexte métier : Première étape du checkout — saisie des informations de livraison
 * (prénom, nom, code postal). Valide les champs obligatoires et affiche des erreurs si vides.
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class CheckoutStep1Page extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);

    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  /**
   * Attend que le formulaire soit visible et prêt.
   */
  async waitForPageLoad(): Promise<void> {
    await expect(this.firstNameInput).toBeVisible();
  }

  /**
   * Remplit le formulaire avec les informations de livraison fournies.
   * Les champs vides ('') ne sont pas remplis — permet de tester les validations.
   */
  async fillShippingInfo(info: {
    firstName: string;
    lastName: string;
    postalCode: string;
  }): Promise<void> {
    if (info.firstName) await this.firstNameInput.fill(info.firstName);
    if (info.lastName) await this.lastNameInput.fill(info.lastName);
    if (info.postalCode) await this.postalCodeInput.fill(info.postalCode);
  }

  /**
   * Valide le formulaire et passe à l'étape 2.
   * À utiliser après fillShippingInfo() avec des données valides.
   */
  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  /**
   * Annule le checkout et retourne au panier.
   */
  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await this.page.waitForURL('**/cart.html');
  }

  /**
   * Retourne le texte du message d'erreur de validation.
   */
  async getErrorMessage(): Promise<string> {
    await expect(this.errorMessage).toBeVisible();
    return (await this.errorMessage.textContent()) ?? '';
  }
}
