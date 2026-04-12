/**
 * login.spec.ts — Tests d'authentification Carter-Cash (Auth0)
 * Créé le : 2026-04-11
 *
 * Contexte métier : Carter-Cash utilise Auth0 pour l'authentification.
 * La connexion redirige vers carter-cash-production.eu.auth0.com avant
 * de revenir sur le site. Ce test couvre le happy path de connexion.
 *
 * Prérequis :
 *   - CC_TEST_EMAIL et CC_TEST_PASSWORD définis dans .env
 *   - Tests exécutés sur l'environnement de recette (pas en production)
 *
 * Couverture :
 *   - Connexion réussie avec un compte de recette valide
 *   - Vérification de la redirection post-login vers carter-cash.com
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { Auth0LoginPage } from '../../pages/Auth0LoginPage.page';
import { ccStandardUser } from '../../../fixtures/users';

test.describe('Authentification Carter-Cash @auth @carter-cash', () => {
  test('connexion réussie avec le compte de recette', async ({ page }) => {
    // Arrange — naviguer depuis la homepage vers Auth0 via "Mon compte"
    const loginPage = new Auth0LoginPage(page);
    await loginPage.navigateToAuth0();

    // Act — remplir et soumettre le formulaire Auth0
    await loginPage.login(ccStandardUser.email, ccStandardUser.password);

    // Assert — après connexion, retour sur carter-cash.com
    await expect(page).toHaveURL(/carter-cash\.com/, { timeout: 15_000 });
  });

  test('affiche une erreur avec des identifiants invalides', async ({ page }) => {
    // Arrange — même flux via "Mon compte"
    const loginPage = new Auth0LoginPage(page);
    await loginPage.navigateToAuth0();

    // Act — soumettre des identifiants incorrects
    await loginPage.login('inconnu@test.com', 'MotDePasseInvalide123!');

    // Assert — Auth0 affiche un message d'erreur
    // On reste sur auth0.com avec un message d'erreur visible
    const errorText = await loginPage.getErrorMessage();
    expect(errorText.length).toBeGreaterThan(0);
  });
});
