/**
 * playwright.cdp.config.ts — Config Playwright pour mode CDP (Chrome existant)
 * Créé le : 2026-04-11
 *
 * Usage : npx playwright test --config=playwright.cdp.config.ts
 *
 * Ce config cible uniquement les tests qui n'ont pas besoin de connexion :
 *   - Recherche par plaque d'immatriculation
 *   - Sélecteur de pneus
 *
 * Prérequis :
 *   Lance Chrome avec :
 *   "C:\Program Files\Google\Chrome\Application\chrome.exe"
 *     --remote-debugging-port=9222
 *     --user-data-dir="C:\chrome-debug"
 *   Puis navigue sur carter-cash.com et passe Cloudflare.
 */

import { defineConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// Chargement du .env
const envPath = path.resolve(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

export default defineConfig({
  testDir: './tests/carter-cash/specs',

  // ⚠️ Pas de testMatch global — chaque project définit ses propres patterns.
  // L'ordre d'exécution est forcé par project.dependencies :
  //   project "main" → project "auth" (auth en dernier car logout détruit la session)

  // Séquentiel obligatoire — on partage un seul Chrome
  fullyParallel: false,
  workers: 1,

  retries: 0,
  // Timeout généreux : ensureStoreSelected() peut prendre 40-60s
  // (homepage + /magasins/ + autocomplétion + reCAPTCHA + navigation retour)
  timeout: 120_000,
  reporter: [['html', { open: 'never' }]],

  use: {
    baseURL: process.env.CC_BASE_URL ?? 'https://www.carter-cash.com',
    // Headed pour voir ce qui se passe en temps réel
    headless: false,
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    viewport: { width: 1280, height: 720 },
    // Timeout plus large car Cloudflare + API Autopass peuvent être lents
    actionTimeout: 20_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      // Tous les tests sauf auth — pas de logout, reCAPTCHA intact
      name: 'main',
      testMatch: [
        '**/tires/tire-selector.spec.ts',
        '**/search/license-plate.spec.ts',
        '**/cart/add-to-cart.spec.ts',
        '**/store/store-change.spec.ts',
        '**/store/store-change-from-product.spec.ts',
        '**/e2e/customer-journeys.spec.ts',
      ],
    },
    {
      // Auth en DERNIER — navigateToAuth0() fait /auth0/logout qui détruit
      // la session Chrome (store cookie + score reCAPTCHA). Si auth tourne
      // avant les tests magasin, ensureStoreSelected() échoue systématiquement.
      name: 'auth',
      testMatch: ['**/auth/login.spec.ts'],
      dependencies: ['main'],
    },
  ],
});
