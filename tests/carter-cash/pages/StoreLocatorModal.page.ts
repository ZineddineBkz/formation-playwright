/**
 * StoreLocatorModal — Modale de changement de magasin Carter-Cash
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-12
 *
 * Contexte métier : Carter-Cash est un réseau de magasins physiques.
 * Le client choisit son magasin de référence depuis la homepage.
 * Ce choix impacte la disponibilité des produits et le Click & Collect.
 *
 * Flux :
 *   1. Clic sur #change-store → modale s'ouvre
 *   2. Saisie code postal → autocomplétion Woosmap (dispatchEvent requis)
 *   3. Clic sur la première suggestion → input mis à jour
 *   4. Clic bouton recherche → reCAPTCHA v3 généré automatiquement (Chrome réel)
 *   5. Liste de magasins apparaît dans .store-list-container.results
 *   6. Clic sur un radio d'un magasin différent → .btn-container s'affiche
 *   7. Clic "Choisir ce magasin" → navigation vers /magasins/select/{code}
 *   8. .text.store dans le header affiche le nouveau nom
 *
 * Détection de l'état initial (magasin sélectionné ou non) :
 *   Quand un magasin EST sélectionné : #change-store ET .text.store sont présents dans le DOM.
 *   Quand AUCUN magasin n'est sélectionné (nouvelle session, utilisateur non connecté) :
 *   ces deux éléments sont absents. On navigue directement vers /magasins/ pour accéder
 *   au formulaire de sélection initiale (page complète, mêmes sélecteurs que la modale).
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-11 :
 *   #change-store                    → bouton "Changer" dans le header (absent si pas de magasin)
 *   #store_locator_form_address      → input code postal (placeholder: "Code postal")
 *   button.inner-search-input        → bouton de recherche (icône loupe)
 *   .address-suggestion ul li        → suggestions Woosmap
 *   .store-list-container.results    → conteneur de la liste (visible après recherche)
 *   #store-list-overflow li          → chaque magasin (radio + nom + adresse)
 *   input[type="radio"].radio        → radio de sélection (name="store-list")
 *   .name                            → nom du magasin dans chaque li
 *   .btn-container a                 → bouton "Choisir ce magasin" (visible quand radio coché)
 *   .text.store                      → nom du magasin sélectionné dans le header
 *
 * ⚠️ reCAPTCHA v3 Enterprise (invisible) :
 *   Fonctionne automatiquement avec le vrai Chrome via CDP (score de confiance élevé).
 *   Pas de bypass nécessaire — le token est généré nativement.
 */

import { type Page, type Locator } from '@playwright/test';

export class StoreLocatorModal {
  private readonly page: Page;

  /** Bouton "Changer" dans le header — présent uniquement si un magasin est sélectionné */
  readonly openButton: Locator;
  /** Input code postal dans la modale */
  readonly postalCodeInput: Locator;
  /** Bouton de recherche (loupe) */
  readonly searchButton: Locator;
  /** Liste des suggestions Woosmap (apparaît pendant la frappe) */
  readonly autocompleteSuggestions: Locator;
  /** Première suggestion de l'autocomplétion */
  readonly firstSuggestion: Locator;
  /** Conteneur de la liste de magasins (visible après recherche) */
  readonly storeListContainer: Locator;
  /** Chaque magasin dans la liste */
  readonly storeItems: Locator;
  /** Nom du magasin actuellement sélectionné (dans le header) — absent si pas de magasin */
  readonly currentStoreName: Locator;
  /**
   * Bouton "Changer de magasin" sur les fiches produit et pages catégorie.
   * Sélecteur vérifié par audit DOM le 2026-04-12 :
   *   button.verify-availability        → fiche produit (première occurrence)
   *   button.verify-availability.state.store-unselect → catégorie (dans .content-container)
   * Les deux classes coexistent — on cible la classe commune.
   */
  readonly changeStoreButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.openButton              = page.locator('#change-store');
    this.changeStoreButton       = page.locator('button.verify-availability').first();
    this.postalCodeInput         = page.locator('#store_locator_form_address');
    this.searchButton            = page.locator('button.inner-search-input');
    this.autocompleteSuggestions = page.locator('.address-suggestion ul li');
    this.firstSuggestion         = page.locator('.address-suggestion ul li:first-child');
    this.storeListContainer      = page.locator('.store-list-container.results');
    this.storeItems              = page.locator('#store-list-overflow li');
    this.currentStoreName        = page.locator('.text.store');
  }

  /**
   * Ouvre la modale de sélection de magasin.
   * Prérequis : un magasin doit être sélectionné (openButton visible).
   */
  async open(): Promise<void> {
    await this.openButton.click();
    await this.postalCodeInput.waitFor({ state: 'visible' });
  }

  /**
   * Recherche des magasins par code postal ou ville.
   *
   * ⚠️ L'autocomplétion Woosmap nécessite un dispatchEvent('input') —
   *    page.fill() seul ne déclenche pas le listener JS custom.
   *
   * @param postalCode - Code postal ou ville (ex: "75001", "28001", "20121")
   */
  async searchByPostalCode(postalCode: string): Promise<void> {
    await this.postalCodeInput.clear();

    // Injecter la valeur et déclencher l'autocomplétion via dispatchEvent
    await this.page.evaluate((code) => {
      const input = document.querySelector('#store_locator_form_address') as HTMLInputElement;
      input.value = code;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, postalCode);

    // Attendre l'apparition des suggestions Woosmap
    await this.autocompleteSuggestions.first().waitFor({ state: 'visible', timeout: 8_000 });
  }

  /**
   * Sélectionne la première suggestion de l'autocomplétion.
   * Attend que la dropdown se ferme (l'input est mis à jour) avant de continuer.
   */
  async selectFirstSuggestion(): Promise<void> {
    await this.firstSuggestion.click();
    // Attendre que la liste de suggestions disparaisse — signe que l'input est à jour
    await this.autocompleteSuggestions.first().waitFor({ state: 'hidden', timeout: 5_000 });
  }

  /**
   * Lance la recherche de magasins (déclenche le reCAPTCHA v3 + AJAX).
   * Attend que la liste des magasins apparaisse.
   */
  async submitSearch(): Promise<void> {
    await this.searchButton.click();
    await this.storeListContainer.waitFor({ state: 'visible', timeout: 30_000 });
    await this.storeItems.first().waitFor({ state: 'visible', timeout: 15_000 });
  }

  /**
   * Vérifie si un magasin est actuellement sélectionné.
   *
   * Indicateur fiable : #change-store est visible dans le header
   * uniquement quand un magasin a été choisi.
   * Absent en nouvelle session ou profil vierge.
   */
  async isStoreSelected(): Promise<boolean> {
    const count = await this.openButton.count();
    if (count === 0) return false;
    return this.openButton.isVisible();
  }

  /**
   * Sélectionne le premier magasin disponible dans la liste, sans filtrage.
   * Utilisé uniquement pour initialiser l'état quand aucun magasin n'est choisi.
   * La liste doit être chargée avant d'appeler cette méthode (après submitSearch).
   *
   * @returns Le nom du magasin sélectionné
   */
  async selectFirstAvailableStore(): Promise<string> {
    const firstStore = this.storeItems.first();
    const storeName = await firstStore.locator('.name').textContent();
    await firstStore.locator('input[type="radio"]').click();
    return storeName?.trim() ?? '';
  }

  /**
   * Garantit qu'un magasin est sélectionné avant de tester le flux de changement.
   *
   * Cas d'usage :
   *   - Nouvelle session Chrome (profil vide, aucun cookie)
   *   - Après un /auth0/logout qui efface le cookie de magasin
   *
   * Si un magasin est déjà sélectionné : ne fait rien.
   * Si aucun magasin : utilise CC_TEST_STORE_CODE pour une navigation directe
   *   vers /magasins/select/{code} — bypass total du reCAPTCHA.
   *
   * ⚠️ Pourquoi navigation directe et pas le formulaire de recherche ?
   *   Le formulaire /magasins/ déclenche reCAPTCHA v3 à chaque soumission.
   *   Après 3-4 appels dans un même run, le score de confiance se dégrade
   *   et le serveur ne renvoie plus les résultats (timeout silencieux).
   *   La navigation directe vers /magasins/select/{code} ne déclenche pas
   *   de reCAPTCHA et est instantanée.
   *
   * @param _postalCode - Ignoré (conservé pour compatibilité API). Utiliser CC_TEST_STORE_CODE dans .env.
   */
  async ensureStoreSelected(_postalCode: string): Promise<void> {
    if (await this.isStoreSelected()) return;

    const storeCode = process.env.CC_TEST_STORE_CODE;
    if (!storeCode) {
      throw new Error(
        '[ensureStoreSelected] CC_TEST_STORE_CODE non défini dans .env. ' +
        'Ajouter CC_TEST_STORE_CODE=<code> (ex: 003) pour éviter le reCAPTCHA.'
      );
    }

    console.log(`[ensureStoreSelected] Aucun magasin — sélection directe code="${storeCode}"`);

    const currentUrl = this.page.url();
    const baseUrl = currentUrl.match(/^https?:\/\/[^/]+/)?.[0]
      ?? process.env.CC_BASE_URL
      ?? 'https://www.carter-cash.com';

    // Navigation directe — pas de reCAPTCHA, pas d'autocomplétion, pas de timeout
    await this.page.goto(`${baseUrl}/magasins/select/${storeCode}`);
    await this.page.waitForLoadState('networkidle', { timeout: 20_000 });

    // Revenir sur la page de départ pour un état propre
    await this.page.goto(currentUrl);
    await this.page.waitForLoadState('networkidle', { timeout: 20_000 });
  }

  /**
   * Retourne le nom du magasin actuellement coché (radio checked).
   */
  async getSelectedStoreInList(): Promise<string> {
    return this.page.evaluate(() => {
      const checked = document.querySelector('#store-list-overflow input[type="radio"]:checked');
      return checked?.closest('li')?.querySelector('.name')?.textContent?.trim() ?? '';
    });
  }

  /**
   * Clique sur le premier magasin de la liste qui n'est PAS l'actuel.
   * Retourne le nom du magasin sélectionné.
   */
  async selectFirstDifferentStore(): Promise<string> {
    // Trouver le premier li dont le radio n'est pas coché
    const firstOtherStore = this.page.locator('#store-list-overflow li').filter({
      hasNot: this.page.locator('input[type="radio"]:checked'),
    }).first();

    const newStoreName = await firstOtherStore.locator('.name').textContent();
    await firstOtherStore.locator('input[type="radio"]').click();

    return newStoreName?.trim() ?? '';
  }

  /**
   * Clique sur "Choisir ce magasin" du magasin coché.
   * Attend la navigation qui suit le clic (redirection vers /magasins/select/{code}).
   */
  async confirmSelection(): Promise<void> {
    // Le bouton est dans le .btn-container du li dont le radio est coché
    const chooseBtn = this.page.locator(
      '#store-list-overflow li:has(input[type="radio"]:checked) .btn-container a'
    );
    await chooseBtn.waitFor({ state: 'visible', timeout: 5_000 });

    // Cliquer et attendre la fin de la chaîne de redirections (/magasins/select → page finale)
    await Promise.all([
      this.page.waitForLoadState('networkidle', { timeout: 20_000 }),
      chooseBtn.click(),
    ]);
  }
}
