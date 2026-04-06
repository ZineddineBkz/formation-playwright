/**
 * login.spec.ts — Tests d'authentification
 * Créé le : 2026-04-05
 *
 * Contexte métier : Vérifie tous les scénarios de connexion sur Swag Labs.
 * La connexion est le point d'entrée de l'application — tout test qui échoue ici
 * bloque l'ensemble des autres flux.
 *
 * Couverture :
 * - Connexion réussie (standard_user)
 * - Connexion refusée (compte bloqué)
 * - Connexion avec credentials invalides
 * - Déconnexion via le menu latéral
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage.page';
import { InventoryPage } from '../../pages/InventoryPage.page';
import { standardUser, lockedOutUser } from '../../fixtures/users';

test.describe('Authentification @auth', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    // Arrange — on part toujours de la page de login
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('connexion réussie avec un compte standard', async ({ page }) => {
    // Arrange
    const inventoryPage = new InventoryPage(page);

    // Act
    await loginPage.login(standardUser);

    // Assert — l'utilisateur est redirigé vers le catalogue
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.waitForPageLoad();
  });

  test('affiche une erreur pour un compte bloqué', async () => {
    // Act
    await loginPage.login(lockedOutUser);

    // Assert — message d'erreur visible avec le bon texte
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('locked out');
  });

  test('affiche une erreur avec des credentials invalides', async () => {
    // Arrange — utilisateur inexistant
    const invalidUser = {
      username: 'unknown_user',
      password: 'wrong_password',
      description: 'Utilisateur invalide',
    };

    // Act
    await loginPage.login(invalidUser);

    // Assert
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Username and password do not match');
  });

  test('affiche une erreur si le nom d\'utilisateur est vide', async () => {
    // Act — on soumet sans remplir les champs
    await loginPage.loginButton.click();

    // Assert
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Username is required');
  });

  test('déconnexion via le menu latéral', async ({ page }) => {
    // Arrange — connexion préalable
    await loginPage.loginAndWaitForInventory(standardUser);
    const inventoryPage = new InventoryPage(page);

    // Act
    await inventoryPage.logout();

    // Assert — retour sur la page de login
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
