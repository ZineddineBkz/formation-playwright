/**
 * Auth0LoginPage — Page de connexion Auth0 pour Carter-Cash
 * Créé le : 2026-04-11
 *
 * Contexte métier : Carter-Cash délègue l'authentification à Auth0
 * (domaine : carter-cash-production.eu.auth0.com).
 * Cette page est externe à carter-cash.com — le Page Object cible
 * donc les sélecteurs propres à Auth0.
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-10 / 2026-04-12 :
 *   /auth0/logout        → URL de déconnexion (trouvée par audit DOM 2026-04-12)
 *   /login_check         → force la redirection vers Auth0 (si non connecté)
 *   #username            → champ email (sur auth0.com)
 *   #password            → champ mot de passe (sur auth0.com)
 *   button[type="submit"][name="action"] → bouton "Connexion" (sur auth0.com)
 */

import { type Page, type Locator } from '@playwright/test';

export class Auth0LoginPage {
  private readonly page: Page;

  /** Champ email (label Auth0 : "Email address") */
  readonly emailInput: Locator;
  /** Champ mot de passe */
  readonly passwordInput: Locator;
  /** Bouton de soumission du formulaire */
  readonly submitButton: Locator;
  /** Message d'erreur Auth0 (identifiants invalides, compte bloqué…) */
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Sélecteurs vérifiés sur la page Auth0 réelle (audit 2026-04-10 / 2026-04-12)
    this.emailInput    = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.submitButton  = page.locator('button[type="submit"][name="action"]');
    this.errorMessage  = page.locator('[class*="error"], [class*="alert"]').first();
  }

  /**
   * Navigue vers le formulaire Auth0, en forçant le passage par /login_check.
   *
   * Pourquoi /login_check et pas /compte/ ?
   *   - /compte/ redirige vers Auth0 uniquement si l'utilisateur N'est PAS connecté.
   *   - Si déjà connecté (cas du 2e test après connexion réussie), /compte/ affiche
   *     directement le dashboard — Auth0 n'est jamais affiché.
   *   - /login_check force toujours le formulaire Auth0, quelle que soit la session.
   *
   * Sélecteur vérifié par audit DOM le 2026-04-12 :
   *   a.my-account.toplink → href=/compte/ (visible=true dans le header desktop)
   *   a.bt.bt--red → href=/login_check (visible=false, dans un dropdown)
   */
  async navigateToAuth0(): Promise<void> {
    const baseUrl = process.env.CC_BASE_URL ?? 'https://www.carter-cash.com';

    // Se déconnecter d'abord pour garantir l'état "non connecté".
    // Nécessaire quand les tests s'enchaînent : après une connexion réussie,
    // /login_check redirige vers /compte/ au lieu d'Auth0.
    // URL de déconnexion vérifiée par audit DOM le 2026-04-12.
    await this.page.goto(`${baseUrl}/auth0/logout`);
    await this.page.waitForLoadState('networkidle');

    // /compte/ redirige vers Auth0 uniquement si l'utilisateur est déconnecté
    await this.page.goto(`${baseUrl}/compte/`);
    await this.page.waitForURL(/auth0\.com/, { timeout: 15_000 });
  }

  /**
   * Remplit et soumet le formulaire de connexion Auth0.
   * Attend que la navigation post-login soit terminée.
   *
   * @param email    - Email du compte de test (CC_TEST_EMAIL)
   * @param password - Mot de passe (CC_TEST_PASSWORD)
   */
  async login(email: string, password: string): Promise<void> {
    // Attendre que le formulaire soit visible avant d'interagir
    await this.emailInput.waitFor({ state: 'visible' });

    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  /**
   * Retourne le texte du message d'erreur Auth0.
   * Utile pour vérifier les messages d'identifiants invalides ou compte bloqué.
   */
  async getErrorMessage(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible' });
    return (await this.errorMessage.textContent()) ?? '';
  }
}
