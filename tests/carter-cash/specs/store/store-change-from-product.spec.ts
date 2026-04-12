/**
 * store-change-from-product.spec.ts — Changement de magasin depuis fiche produit et catégorie
 * Créé le : 2026-04-12
 *
 * Contexte métier : Le bouton "Changer de magasin" est présent sur plusieurs surfaces
 * du site Carter-Cash. Il permet au client de sélectionner un magasin directement
 * depuis le contexte d'un produit (vérification de disponibilité Click & Collect).
 *
 * Surfaces testées :
 *   1. Fiche produit — URL stable /pneus/p/{ref} — bouton button.verify-availability
 *   2. Page catégorie — /pneus/ — premier bouton button.verify-availability dans la liste
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-12 :
 *   button.verify-availability            → bouton "Changer de magasin" (fiche + catégorie)
 *   button.verify-availability.store-unselect → variante catégorie (dans .content-container)
 *   Voir StoreLocatorModal.page.ts pour les sélecteurs de la modale elle-même.
 *
 * Couverture TNR :
 *   ✅ [Fiche produit]   Clic "Changer de magasin" → modale s'ouvre
 *   ✅ [Fiche produit]   Flux complet de changement → .text.store mis à jour
 *   ✅ [Catégorie]       Clic "Changer de magasin" → modale s'ouvre
 *   ✅ [Catégorie]       Flux complet de changement → .text.store mis à jour
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { StoreLocatorModal } from '../../pages/StoreLocatorModal.page';
import { defaultPostalCode } from '../../../fixtures/stores';

const BASE_URL = process.env.CC_BASE_URL ?? 'https://www.carter-cash.com';

/**
 * URL d'une fiche produit stable pour les tests.
 * Surchargeable via CC_TEST_PRODUCT_URL dans .env.
 * URL vérifiée par audit DOM le 2026-04-12 — produit pneu UNIROYAL (référence stable).
 */
const PRODUCT_URL = process.env.CC_TEST_PRODUCT_URL
  ?? `${BASE_URL}/pneus/p/205-55-r16-91V-361032-UNI08`;

/** URL de la catégorie pneus — vérifiée par audit DOM le 2026-04-12 */
const CATEGORY_URL = `${BASE_URL}/pneus/`;

// ============================================================
// Tests depuis une fiche produit
// ============================================================

test.describe('Changement de magasin depuis fiche produit @magasin @produit @carter-cash', () => {
 
  test('le changement de magasin depuis la fiche produit met à jour .text.store', async ({ page }) => {
    // Arrange
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');
    const modal = new StoreLocatorModal(page);

    // Pré-condition : un magasin doit être sélectionné
    await modal.ensureStoreSelected(defaultPostalCode.value);

    // Retour sur la fiche produit après la pré-condition
    await page.goto(PRODUCT_URL);
    await page.waitForLoadState('networkidle');

    // Capturer le magasin actuel
    const initialStoreName = await modal.currentStoreName.textContent();
    console.log('[Fiche produit] Magasin initial :', initialStoreName?.trim());

    // Act — ouvrir la modale depuis le bouton contextuel de la fiche
    await modal.changeStoreButton.waitFor({ state: 'visible' });
    await modal.changeStoreButton.click();
    await expect(modal.postalCodeInput).toBeVisible();

    // Flux complet de changement
    await modal.searchByPostalCode(defaultPostalCode.value);
    await modal.selectFirstSuggestion();
    await modal.submitSearch();
    const newStoreName = await modal.selectFirstDifferentStore();
    console.log('[Fiche produit] Nouveau magasin :', newStoreName);
    await modal.confirmSelection();

    // Assert — le header affiche le nouveau magasin
    const updatedStoreName = await modal.currentStoreName.textContent();
    console.log('[Fiche produit] Magasin après changement :', updatedStoreName?.trim());

    expect(updatedStoreName?.trim()).toBe(newStoreName);
    expect(updatedStoreName?.trim()).not.toBe(initialStoreName?.trim());
  });
});

// ============================================================
// Tests depuis une page catégorie
// ============================================================

test.describe('Changement de magasin depuis une catégorie @magasin @categorie @carter-cash', () => {

  test('le changement de magasin depuis la catégorie met à jour .text.store', async ({ page }) => {
    // Arrange
    await page.goto(CATEGORY_URL);
    await page.waitForLoadState('networkidle');
    const modal = new StoreLocatorModal(page);

    // Pré-condition
    await modal.ensureStoreSelected(defaultPostalCode.value);

    // Retour sur la catégorie
    await page.goto(CATEGORY_URL);
    await page.waitForLoadState('networkidle');

    // Capturer le magasin actuel
    const initialStoreName = await modal.currentStoreName.textContent();
    console.log('[Catégorie] Magasin initial :', initialStoreName?.trim());

    // Act — ouvrir la modale depuis le premier produit de la liste
    await modal.changeStoreButton.waitFor({ state: 'visible' });
    await modal.changeStoreButton.click();
    await expect(modal.postalCodeInput).toBeVisible();

    // Flux complet de changement
    await modal.searchByPostalCode(defaultPostalCode.value);
    await modal.selectFirstSuggestion();
    await modal.submitSearch();
    const newStoreName = await modal.selectFirstDifferentStore();
    console.log('[Catégorie] Nouveau magasin :', newStoreName);
    await modal.confirmSelection();

    // Assert
    const updatedStoreName = await modal.currentStoreName.textContent();
    console.log('[Catégorie] Magasin après changement :', updatedStoreName?.trim());

    expect(updatedStoreName?.trim()).toBe(newStoreName);
    expect(updatedStoreName?.trim()).not.toBe(initialStoreName?.trim());
  });
});
