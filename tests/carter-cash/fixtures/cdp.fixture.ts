/**
 * cdp.fixture.ts — Fixture Playwright pour connexion CDP
 * Créé le : 2026-04-11
 *
 * Contexte métier : Carter-Cash utilise Cloudflare en production.
 * Cette fixture contourne le problème en attachant Playwright au Chrome
 * déjà ouvert par l'utilisateur (qui a lui-même passé la vérification Cloudflare).
 *
 * Prérequis avant de lancer les tests :
 *   1. Fermer tout Chrome ouvert
 *   2. Lancer Chrome avec le port de debug :
 *      "C:\Program Files\Google\Chrome\Application\chrome.exe"
 *        --remote-debugging-port=9222
 *        --user-data-dir="C:\chrome-debug"
 *   3. Naviguer manuellement vers https://www.carter-cash.com
 *   4. Passer Cloudflare si nécessaire
 *   5. Lancer les tests : npx playwright test --config=playwright.cdp.config.ts
 *
 * Ce que fait cette fixture :
 *   - Se connecte au Chrome existant via CDP (pas de nouveau browser lancé)
 *   - Réutilise le contexte Chrome existant (cookies Cloudflare inclus)
 *   - Ouvre un nouvel onglet propre pour chaque test
 *   - Ne ferme PAS le navigateur de l'utilisateur après les tests
 */

import { test as base, chromium, type Browser, type BrowserContext } from '@playwright/test';

export const test = base.extend<
  // Fixtures de test (une instance par test)
  { page: import('@playwright/test').Page },
  // Fixtures worker (partagées entre tests du même worker)
  { cdpBrowser: Browser; cdpContext: BrowserContext }
>({
  /**
   * Worker-scoped : une seule connexion CDP partagée par worker.
   * Évite d'ouvrir plusieurs connexions simultanées au même Chrome.
   */
  cdpBrowser: [async ({}, use) => {
    let browser: Browser;
    const slowMo = process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 0;
    try {
      browser = await chromium.connectOverCDP('http://localhost:9222', { slowMo });
      console.log(`\n✅ Connecté au Chrome existant via CDP${slowMo ? ` (slowMo: ${slowMo}ms)` : ''}\n`);
    } catch {
      throw new Error(
        '\n❌ Impossible de se connecter à Chrome CDP.\n\n' +
        'Étapes :\n' +
        '  1. Ferme Chrome complètement\n' +
        '  2. Lance cette commande :\n' +
        '     "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" ' +
        '--remote-debugging-port=9222 --user-data-dir="C:\\chrome-debug"\n' +
        '  3. Navigue vers carter-cash.com et passe Cloudflare\n' +
        '  4. Relance les tests\n'
      );
    }
    await use(browser);
    // Ne PAS fermer — c'est le navigateur de l'utilisateur
  }, { scope: 'worker' }],

  /**
   * Worker-scoped : réutilise le contexte Chrome existant.
   * Ce contexte contient déjà les cookies Cloudflare — pas besoin de les repasser.
   */
  cdpContext: [async ({ cdpBrowser }, use) => {
    const contexts = cdpBrowser.contexts();
    if (contexts.length === 0) {
      throw new Error('Aucun contexte trouvé dans Chrome. Ouvre un onglet sur carter-cash.com.');
    }
    await use(contexts[0]);
  }, { scope: 'worker' }],

  /**
   * Test-scoped : chaque test reçoit un nouvel onglet propre.
   * L'onglet est fermé après chaque test pour éviter les interférences.
   */
  page: async ({ cdpContext }, use) => {
    const page = await cdpContext.newPage();
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';
