/**
 * store-change.spec.ts — Tests TNR du changement de magasin
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-12
 *
 * Contexte métier : Le magasin sélectionné conditionne la disponibilité des produits
 * et le Click & Collect chez Carter-Cash. C'est un flux critique pour l'expérience client.
 *
 * Flux testé :
 *   1. Clic #change-store → modale s'ouvre
 *   2. Saisie code postal → suggestions Woosmap apparaissent
 *   3. Clic première suggestion → input mis à jour
 *   4. Clic recherche → reCAPTCHA v3 (Chrome réel = fonctionne) + AJAX
 *   5. Liste de magasins apparaît
 *   6. Clic sur un magasin différent → "Choisir ce magasin" apparaît
 *   7. Clic "Choisir ce magasin" → navigation + .text.store mis à jour
 *
 * Gestion de l'état initial :
 *   Le test de changement nécessite qu'un magasin soit déjà sélectionné pour pouvoir
 *   en choisir un "différent". Si aucun magasin n'est sélectionné (nouvelle session
 *   Chrome, profil vierge, utilisateur non connecté), ensureStoreSelected() effectue
 *   automatiquement une première sélection avant le test.
 *
 * Multi-pays :
 *   Le code postal est résolu depuis CC_TEST_POSTAL_CODE (.env) ou détecté
 *   automatiquement depuis CC_BASE_URL (France, Espagne, Italie, Maroc).
 *   Voir tests/fixtures/stores.ts.
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-11 :
 *   Voir StoreLocatorModal.page.ts pour la liste complète
 *
 * Couverture TNR :
 *   ✅ La modale s'ouvre correctement
 *   ✅ L'autocomplétion répond à la saisie du code postal
 *   ✅ La liste de magasins est chargée après recherche
 *   ✅ Le changement de magasin met à jour .text.store (avec pré-condition magasin garanti)
 */

import { test, expect } from '../../fixtures/cdp.fixture';
import { StoreLocatorModal } from '../../pages/StoreLocatorModal.page';
import { defaultPostalCode } from '../../../fixtures/stores';

test.describe('Changement de magasin @magasin @carter-cash', () => {

  test('le changement de magasin met à jour le nom dans le header', async ({ page }) => {
    // Arrange
    await page.goto(process.env.CC_BASE_URL ?? 'https://www.carter-cash.com');
    await page.waitForLoadState('networkidle');
    const modal = new StoreLocatorModal(page);

    // Pré-condition : s'assurer qu'un magasin est sélectionné
    // (cas nouvelle session ou utilisateur sans magasin mémorisé)
    // Si un magasin est déjà choisi, cette méthode ne fait rien.
    await modal.ensureStoreSelected(defaultPostalCode.value);

    // Capturer le nom du magasin APRÈS la pré-condition (état garanti)
    const initialStoreName = await modal.currentStoreName.textContent();
    console.log('Magasin initial (garanti) :', initialStoreName?.trim());

    // Act — flux complet de changement de magasin
    await modal.open();
    await modal.searchByPostalCode(defaultPostalCode.value);
    await modal.selectFirstSuggestion();
    await modal.submitSearch();

    // Sélectionner un magasin différent du magasin actuel
    const newStoreName = await modal.selectFirstDifferentStore();
    console.log('Nouveau magasin choisi :', newStoreName);

    // Confirmer la sélection → navigation
    await modal.confirmSelection();

    // Assert — le nom dans le header correspond au magasin sélectionné
    const updatedStoreName = await modal.currentStoreName.textContent();
    console.log('Magasin après changement :', updatedStoreName?.trim());

    expect(updatedStoreName?.trim()).toBe(newStoreName);
    expect(updatedStoreName?.trim()).not.toBe(initialStoreName?.trim());
  });

  test('la liste des magasins affiche des noms et distances', async ({ page }) => {
    // Arrange
    await page.goto(process.env.CC_BASE_URL ?? 'https://www.carter-cash.com');
    await page.waitForLoadState('networkidle');
    const modal = new StoreLocatorModal(page);

    // Pré-condition
    await modal.ensureStoreSelected(defaultPostalCode.value);

    await modal.open();
    await modal.searchByPostalCode(defaultPostalCode.value);
    await modal.selectFirstSuggestion();
    await modal.submitSearch();

    // Assert — la liste contient des magasins avec les infos métier attendues
    const storeCount = await modal.storeItems.count();
    expect(storeCount).toBeGreaterThan(0);

    // Le premier magasin a un nom et une distance
    const firstName = await modal.storeItems.first().locator('.name').textContent();
    const firstDistance = await modal.storeItems.first().locator('.distance').textContent();

    expect(firstName?.trim().length).toBeGreaterThan(0);
    expect(firstDistance?.trim()).toMatch(/km/i);
  });
});
