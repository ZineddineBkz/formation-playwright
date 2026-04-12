/**
 * customer-journeys.spec.ts — Parcours clients E2E Carter-Cash
 * Créé le : 2026-04-12
 *
 * Ces tests simulent des vrais comportements d'acheteurs, pas des vérifications HTML.
 * Chaque test couvre un scénario métier complet du point de vue utilisateur.
 *
 * Parcours couverts :
 *
 *   [PNEUS] Un client cherche des pneus 205/55 R16, parcourt le catalogue,
 *           ouvre une fiche, vérifie le prix et la disponibilité Click & Collect.
 *
 *   [MAGASIN + DISPO] Un client sélectionne un magasin puis vérifie sur une fiche
 *                     produit que la disponibilité Click & Collect est bien affichée.
 *
 *   [CONNEXION] Un client se connecte, accède à son espace compte, puis se déconnecte.
 *               On vérifie qu'il est bien identifié puis déconnecté.
 *
 *   [PLAQUE → CATALOGUE] (recette uniquement) Un client saisit sa plaque, son véhicule
 *                        est identifié, des pièces compatibles lui sont proposées.
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { StoreLocatorModal } from '../../pages/StoreLocatorModal.page';
import { Auth0LoginPage } from '../../pages/Auth0LoginPage.page';
import { ccStandardUser } from '../../../fixtures/users';
import { defaultPostalCode } from '../../../fixtures/stores';

const BASE_URL = process.env.CC_BASE_URL ?? 'https://www.carter-cash.com';

// ============================================================
// Parcours 1 : Recherche de pneus → fiche produit → disponibilité
// ============================================================

test('Parcours client : chercher des pneus 205/55 R16, ouvrir une fiche et vérifier le prix @e2e @pneus', async ({ page }) => {
  // --- Étape 1 : Arriver sur la homepage ---
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');

  // --- Étape 2 : Sélectionner une dimension de pneu ---
  await page.locator('#tire_selector_width').selectOption('205');
  await page.waitForFunction(
    () => (document.querySelector('#tire_selector_height') as HTMLSelectElement)?.options.length > 1,
    { timeout: 10_000 }
  );
  await page.locator('#tire_selector_height').selectOption('55');
  await page.waitForFunction(
    () => (document.querySelector('#tire_selector_diameter') as HTMLSelectElement)?.options.length > 1,
    { timeout: 10_000 }
  );
  await page.locator('#tire_selector_diameter').selectOption('16');

  // --- Étape 3 : Lancer la recherche → arriver sur le catalogue ---
  await Promise.all([
    page.waitForURL(url => url.pathname !== '/', { timeout: 15_000 }),
    page.locator('#tire-selector-form input[type="submit"]').click(),
  ]);

  // Vérification 1 : on est sur une page de résultats pneus
  expect(page.url()).toMatch(/pneus/);
  await expect(page.locator('h1')).toContainText(/205.*55.*16/i, { timeout: 10_000 });

  // --- Étape 4 : Vérifier que le catalogue contient des produits avec des prix ---
  const prices = page.locator('.main-price, .price, [class*="price"]');
  await prices.first().waitFor({ state: 'visible', timeout: 10_000 });
  const priceCount = await prices.count();
  expect(priceCount).toBeGreaterThan(0);

  // Vérification 2 : les prix sont en euros et non nuls
  const firstPriceText = await prices.first().textContent();
  expect(firstPriceText).toMatch(/\d+[.,]\d+\s*€|€\s*\d+/);

  // --- Étape 5 : Cliquer sur le premier produit → fiche produit ---
  // Sélecteur ciblé sur les fiches pneus : href="/pneus/p/..." (vérifié par audit DOM 2026-04-12)
  const firstProduct = page.locator('a[href*="/pneus/p/"]').first();
  await firstProduct.waitFor({ state: 'visible', timeout: 10_000 });
  await firstProduct.click();
  await page.waitForLoadState('networkidle');

  // Vérification 3 : on est sur une fiche produit pneu
  expect(page.url()).toMatch(/\/pneus\/p\//);

  // Vérification 4 : un prix est affiché sur la fiche
  const fichePrice = page.locator('.main-price, .price-ttc, [class*="price"]').first();
  await expect(fichePrice).toBeVisible({ timeout: 10_000 });
  const fichePriceText = await fichePrice.textContent();
  expect(fichePriceText).toMatch(/\d/);

  // Vérification 5 : la section Click & Collect est présente (bouton "Changer de magasin")
  const changeStoreBtn = page.locator('button.verify-availability').first();
  await expect(changeStoreBtn).toBeVisible({ timeout: 10_000 });
  expect(await changeStoreBtn.textContent()).toMatch(/magasin/i);

  console.log(`✅ Pneus 205/55 R16 → fiche produit ${page.url()} — prix : ${fichePriceText?.trim()}`);
});

// ============================================================
// Parcours 2 : Sélectionner un magasin → vérifier dispo Click & Collect
// ============================================================

test('Parcours client : choisir un magasin puis vérifier la disponibilité Click & Collect @e2e @magasin @click-collect', async ({ page }) => {
  // --- Étape 1 : Aller sur une fiche produit directement ---
  const productUrl = process.env.CC_TEST_PRODUCT_URL
    ?? `${BASE_URL}/pneus/p/205-55-r16-91V-361032-UNI08`;
  await page.goto(productUrl);
  await page.waitForLoadState('networkidle');

  const modal = new StoreLocatorModal(page);

  // --- Étape 2 : Garantir qu'un magasin est sélectionné ---
  await modal.ensureStoreSelected(defaultPostalCode.value);

  // Retour sur la fiche après la sélection initiale si nécessaire
  if (!page.url().includes('/p/')) {
    await page.goto(productUrl);
    await page.waitForLoadState('networkidle');
  }

  // Vérification 1 : un magasin est affiché dans le header
  await expect(modal.currentStoreName).toBeVisible();
  const selectedStore = await modal.currentStoreName.textContent();
  expect(selectedStore?.trim().length).toBeGreaterThan(0);
  console.log(`Magasin sélectionné : ${selectedStore?.trim()}`);

  // --- Étape 3 : Le bouton "Changer de magasin" est présent sur la fiche ---
  const changeBtn = page.locator('button.verify-availability').first();
  await expect(changeBtn).toBeVisible({ timeout: 10_000 });

  // --- Étape 4 : Cliquer → la modale s'ouvre ---
  await changeBtn.click();
  await expect(modal.postalCodeInput).toBeVisible({ timeout: 10_000 });

  // --- Étape 5 : Changer de magasin depuis la fiche ---
  await modal.searchByPostalCode(defaultPostalCode.value);
  await modal.selectFirstSuggestion();
  await modal.submitSearch();

  const newStore = await modal.selectFirstDifferentStore();
  await modal.confirmSelection();

  // Vérification 2 : le magasin dans le header a changé
  const updatedStore = await modal.currentStoreName.textContent();
  expect(updatedStore?.trim()).toBe(newStore);
  expect(updatedStore?.trim()).not.toBe(selectedStore?.trim());

  console.log(`✅ Magasin changé : ${selectedStore?.trim()} → ${updatedStore?.trim()}`);

  // Vérification 3 : on est bien revenu sur la page produit (pas redirigé ailleurs)
  expect(page.url()).toContain('/pneus/');
});

// ============================================================
// Parcours 3 : Connexion → espace compte → déconnexion
// ============================================================

test('Parcours client : se connecter, accéder au compte, se déconnecter @e2e @auth', async ({ page }) => {
  const loginPage = new Auth0LoginPage(page);

  // --- Étape 1 : Aller sur Auth0 via le flux de déconnexion forcée ---
  await loginPage.navigateToAuth0();

  // Vérification 1 : on est bien sur Auth0
  expect(page.url()).toMatch(/auth0\.com/);

  // --- Étape 2 : Se connecter ---
  await loginPage.login(ccStandardUser.email, ccStandardUser.password);

  // Vérification 2 : retour sur carter-cash.com après Auth0
  await expect(page).toHaveURL(/carter-cash\.com/, { timeout: 20_000 });

  // Vérification 3 : le header indique que l'utilisateur est connecté
  // "Mon compte" change d'état (icône cochée visible sur screenshot)
  const accountLink = page.locator('a.my-account.toplink').first();
  await expect(accountLink).toBeVisible({ timeout: 10_000 });

  // --- Étape 3 : Naviguer vers l'espace compte ---
  await accountLink.click();
  await page.waitForLoadState('networkidle');

  // Vérification 4 : on est sur /compte/ et PAS sur auth0.com (déjà connecté)
  expect(page.url()).toContain('carter-cash.com');
  expect(page.url()).not.toMatch(/auth0\.com/);

  // Vérification 5 : la page compte contient des éléments réservés aux connectés
  const pageText = await page.locator('body').innerText();
  // La page compte doit mentionner le compte, les commandes ou le profil
  expect(pageText.toLowerCase()).toMatch(/commande|profil|compte|adresse|fidélité/i);
  console.log(`✅ Connecté — URL compte : ${page.url()}`);

  // --- Étape 4 : Se déconnecter ---
  await page.goto(`${BASE_URL}/auth0/logout`);
  await page.waitForLoadState('networkidle');

  // Vérification 6 : après déconnexion, retour sur le site (pas compte privé)
  expect(page.url()).toContain('carter-cash.com');

  // Vérification 7 : le lien "Mon compte" ne montre plus l'état connecté
  // (pas de coche, le clic redirige vers Auth0 et non /compte/ directement)
  await page.goto(`${BASE_URL}/compte/`);
  await page.waitForURL(/auth0\.com/, { timeout: 15_000 });
  expect(page.url()).toMatch(/auth0\.com/);
  console.log('✅ Déconnexion confirmée — /compte/ redirige vers Auth0');
});

// ============================================================
// Parcours 4 : Plaque → catalogue de pièces filtrées (recette uniquement)
// ============================================================

const isRecette = process.env.CC_RECAPTCHA_DISABLED === 'true';

test('Parcours client : saisir sa plaque et recevoir des pièces compatibles @e2e @plaque', async ({ page }) => {
  if (!isRecette) {
    test.skip(true, 'Nécessite CC_RECAPTCHA_DISABLED=true sur l\'env de recette');
  }

  const testPlate = process.env.CC_TEST_PLATE ?? 'AA-123-BB';

  // --- Étape 1 : Homepage ---
  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');

  // --- Étape 2 : Aller sur l'onglet "Pièces auto" ---
  await page.locator('.selector.carpart').click();
  await page.locator('#license_plate_licensePlate').waitFor({ state: 'visible' });

  // --- Étape 3 : Saisir la plaque et soumettre ---
  await page.locator('#license_plate_licensePlate').fill(testPlate);
  await Promise.all([
    page.waitForURL(url => url.pathname !== '/', { timeout: 20_000 }),
    page.locator('#license_plate_send').click(),
  ]);

  // Vérification 1 : on a quitté la homepage
  expect(page.url()).not.toBe(BASE_URL + '/');

  // Vérification 2 : la page mentionne le véhicule (marque ou modèle)
  const expectedBrand = process.env.CC_TEST_PLATE_BRAND;
  if (expectedBrand) {
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toUpperCase()).toContain(expectedBrand.toUpperCase());
    console.log(`✅ Véhicule identifié : ${expectedBrand}`);
  }

  // Vérification 3 : des pièces compatibles sont proposées avec des prix
  const prices = page.locator('.main-price, [class*="price"]');
  await prices.first().waitFor({ state: 'visible', timeout: 15_000 });
  const priceCount = await prices.count();
  expect(priceCount).toBeGreaterThan(0);

  // Vérification 4 : les pièces ont des noms (pas une page d'erreur)
  const productNames = page.locator('.product-name, .product-title, h2, h3').first();
  await expect(productNames).toBeVisible({ timeout: 10_000 });

  console.log(`✅ Plaque ${testPlate} → ${priceCount} prix affichés sur ${page.url()}`);
});
