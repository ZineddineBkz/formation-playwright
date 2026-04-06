/**
 * auth.helper.ts — Helper d'authentification
 * Créé le : 2026-04-05
 *
 * Contexte métier : Centralise la logique de connexion réutilisée dans tous les tests
 * qui nécessitent un état connecté. Évite de répéter les étapes de login dans chaque spec.
 *
 * Usage dans un beforeEach :
 *   await loginAs(page, standardUser);
 *
 * Choix technique : Fonction simple plutôt qu'une fixture Playwright complexe,
 * pour faciliter la compréhension en phase d'apprentissage.
 */

import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.page';
import { User } from '../fixtures/users';

/**
 * Connecte l'utilisateur et attend la redirection vers le catalogue.
 * À appeler dans beforeEach pour les tests qui nécessitent un état authentifié.
 *
 * @param page — instance de page Playwright
 * @param user — utilisateur à connecter (depuis tests/fixtures/users.ts)
 */
export async function loginAs(page: Page, user: User): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.loginAndWaitForInventory(user);
}
