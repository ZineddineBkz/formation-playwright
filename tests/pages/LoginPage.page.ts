/**
 * LoginPage — Page Object pour la page de connexion
 * Créé le : 2026-04-05
 *
 * Contexte métier : Point d'entrée unique de Swag Labs. Gère les connexions réussies,
 * les échecs (compte bloqué, credentials invalides) et les messages d'erreur associés.
 *
 * Sélecteurs : Swag Labs utilise l'attribut data-test (équivalent data-testid).
 * Priorité respectée : data-test > getByRole > autres.
 */

import { Page, Locator, expect } from '@playwright/test';
import { User } from '../fixtures/users';

export class LoginPage {
  readonly page: Page;

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    // Bouton X pour fermer le message d'erreur
    this.errorCloseButton = page.locator('[data-test="error"] button');
  }

  /**
   * Navigue vers la page de login.
   * Utilise la baseURL définie dans playwright.config.ts.
   */
  async navigate(): Promise<void> {
    await this.page.goto('/');
    await expect(this.loginButton).toBeVisible();
  }

  /**
   * Effectue la connexion avec les credentials fournis.
   * Ne vérifie pas le résultat — à combiner avec les assertions dans les specs.
   */
  async login(user: User): Promise<void> {
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }

  /**
   * Connexion réussie — attend la redirection vers le catalogue.
   * À utiliser dans les tests qui nécessitent un état connecté.
   */
  async loginAndWaitForInventory(user: User): Promise<void> {
    await this.login(user);
    await this.page.waitForURL('**/inventory.html');
  }

  /**
   * Retourne le texte du message d'erreur affiché après un échec de connexion.
   */
  async getErrorMessage(): Promise<string> {
    await expect(this.errorMessage).toBeVisible();
    return (await this.errorMessage.textContent()) ?? '';
  }
}
