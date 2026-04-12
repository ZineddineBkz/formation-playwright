/**
 * Configuration Playwright — Carter-Cash (recette)
 * Créé le : 2026-04-11
 *
 * Cible : https://www.carter-cash.com (environnement de recette)
 *
 * Choix techniques :
 * - Chromium uniquement en développement (plus rapide, feedback immédiat)
 * - Screenshot et vidéo activés sur les échecs pour faciliter le débogage
 * - Trace activée au premier retry pour l'analyse post-mortem dans le Trace Viewer
 * - Chargement manuel du .env via fs (Playwright ne le charge pas automatiquement)
 *
 * Note Cloudflare :
 * Carter-Cash utilise Cloudflare en production.
 * Les tests doivent tourner sur l'environnement de recette où Cloudflare est désactivé.
 * Si besoin d'inspecter la production : utiliser scripts/audit-carter-cash.js (CDP).
 */

import { defineConfig, devices } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Chargement du fichier .env.
 * En CI, les variables sont injectées directement par le pipeline
 * et ont priorité sur le fichier .env (grâce à la condition if not in process.env).
 */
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
    // Ne pas écraser une variable déjà définie (priorité aux variables CI)
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
} else {
  console.warn('[config] Fichier .env introuvable — les variables CI doivent être définies.');
}

export default defineConfig({
  testDir: './tests/carter-cash/specs',

  /* Exécution parallèle des fichiers de test */
  fullyParallel: true,

  /* Interdit test.only en CI pour éviter les oublis */
  forbidOnly: !!process.env.CI,

  /* Retry uniquement en CI — en local on veut voir l'échec immédiatement */
  retries: process.env.CI ? 2 : 0,

  /* Workers : séquentiel en CI pour la stabilité, auto en local */
  workers: process.env.CI ? 1 : undefined,

  reporter: [['html', { open: 'never' }]],

  use: {
    baseURL: process.env.CC_BASE_URL ?? 'https://www.carter-cash.com',

    headless: process.env.CI ? true : false,
    launchOptions: {
      slowMo: 0,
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
      name: 'carter-cash',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
