/**
 * Configuration Playwright — Saucedemo (Swag Labs)
 * Cible : https://www.saucedemo.com (environnement de démonstration stable)
 * Créé le : 2026-04-05
 *
 * Choix techniques :
 * - Chromium uniquement en développement (plus rapide, feedback immédiat)
 * - Firefox et WebKit commentés mais disponibles pour la CI ou les campagnes multi-navigateurs
 * - Screenshot et vidéo activés sur les échecs pour faciliter le débogage
 * - Trace activée au premier retry pour l'analyse post-mortem dans le Trace Viewer
 * - Chargement manuel du .env via fs (dotenv non installé, Playwright ne le charge pas dans ce contexte)
 */

import { defineConfig, devices } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Chargement du fichier .env selon l'environnement cible.
 *
 * Utilisation :
 *   Local (défaut)  : npx playwright test
 *   Staging         : TEST_ENV=staging npx playwright test
 *   Preprod         : TEST_ENV=preprod npx playwright test
 *
 * En CI, les variables sont injectées directement par le pipeline
 * et ont priorité sur les fichiers .env (grâce à la condition if not in process.env).
 */
const testEnv = process.env.TEST_ENV ?? 'local';
const envFile = testEnv === 'local' ? '.env' : `.env.${testEnv}`;
const envPath = path.resolve(__dirname, envFile);

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    // Ne pas écraser une variable déjà définie (priorité aux variables CI)
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
} else {
  console.warn(`[config] Fichier d'environnement introuvable : ${envFile}`);
}

export default defineConfig({
  testDir: './tests/specs',

  /* Exécution parallèle des fichiers de test */
  fullyParallel: true,

  /* Interdit test.only en CI pour éviter les oublis */
  forbidOnly: !!process.env.CI,

  /* Retry uniquement en CI — en local on veut voir l'échec immédiatement */
  retries: process.env.CI ? 2 : 0,

  /* Workers : séquentiel en CI pour la stabilité, auto en local */
  workers: process.env.CI ? 1 : undefined,

  /* Rapport HTML généré dans playwright-report/ */
  // reporter: 'html',
  reporter: [['html', { open: 'never' }]],

  use: {
    /* URL de base — tous les goto('') utilisent cette racine */
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',

    headless: process.env.CI ? true : false,
      launchOptions: {
      slowMo: process.env.CI ? 0 : 0,
    },

    /* Screenshot uniquement sur échec */
    screenshot: 'only-on-failure',

    /* Vidéo uniquement sur échec */
    video: 'retain-on-failure',

    /* Trace au premier retry pour le Trace Viewer */
    trace: 'on-first-retry',

    /* Viewport standard Desktop */
    viewport: { width: 1280, height: 720 },
  },

  projects: [
    {
      /* Navigateur principal pour le développement */
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    /* Décommenter pour les campagnes multi-navigateurs ou la CI */
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
