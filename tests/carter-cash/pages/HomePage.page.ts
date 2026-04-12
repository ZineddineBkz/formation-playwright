/**
 * HomePage — Page d'accueil Carter-Cash
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-11 (audit DOM réel)
 *
 * Contexte métier : La homepage propose deux panneaux de recherche via deux onglets :
 *   1. Onglet "Trouvez vos pièces auto" (.selector.carpart) → formulaire plaque
 *   2. Onglet "Trouvez vos pneus" (.selector.tire) → sélecteur par dimension (actif par défaut)
 *
 * ⚠️ reCAPTCHA Enterprise sur le formulaire plaque :
 *   La soumission de la plaque déclenche grecaptcha.enterprise avant l'envoi.
 *   Les tests ne peuvent pas soumettre ce formulaire automatiquement.
 *   On teste uniquement que le formulaire est interactif (saisie, visibilité).
 *
 * Sélecteurs vérifiés par audit DOM réel le 2026-04-11 :
 *   .selector.carpart              → onglet "pièces auto" (affiche le formulaire plaque)
 *   .selector.tire                 → onglet "pneus" (visible par défaut)
 *   #license_plate_licensePlate    → input plaque (masqué par défaut, visible après clic onglet)
 *   #license_plate_send            → bouton "Rechercher" du formulaire plaque
 *   #tire_selector_width           → select Largeur
 *   #tire_selector_height          → select Hauteur
 *   #tire_selector_diameter        → select Diamètre
 *   #tire-selector-form input[type="submit"] → bouton submit pneus (input, pas button)
 */

import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class HomePage extends BasePage {
  /** URL de la page d'accueil Carter-Cash */
  static readonly URL = process.env.CC_BASE_URL ?? 'https://www.carter-cash.com';

  // --- Onglets du sélecteur principal ---
  /** Onglet "Trouvez vos pièces auto" — cliquer pour afficher le formulaire plaque */
  readonly carpartTab: Locator;
  /** Onglet "Trouvez vos pneus" — actif par défaut */
  readonly tireTab: Locator;

  // --- Formulaire recherche par plaque (visible seulement après clic sur carpartTab) ---
  /** Champ de saisie de la plaque d'immatriculation */
  readonly licensePlateInput: Locator;
  /** Bouton "Rechercher" du formulaire plaque */
  readonly licensePlateSubmit: Locator;

  // --- Sélecteur de pneus (visible par défaut) ---
  /** Select "Largeur" du sélecteur de pneus */
  readonly tireSelectorWidth: Locator;
  /** Select "Hauteur" du sélecteur de pneus */
  readonly tireSelectorHeight: Locator;
  /** Select "Diamètre" du sélecteur de pneus */
  readonly tireSelectorDiameter: Locator;
  /**
   * Submit du formulaire pneus.
   * C'est un <input type="submit"> dans le form#tire-selector-form (pas un <button>).
   */
  readonly tireSelectorSubmit: Locator;

  constructor(page: Page) {
    super(page);

    // Sélecteurs vérifiés sur le DOM réel (audit 2026-04-11)
    this.carpartTab = page.locator('.selector.carpart');
    this.tireTab    = page.locator('.selector.tire');

    this.licensePlateInput  = page.locator('#license_plate_licensePlate');
    this.licensePlateSubmit = page.locator('#license_plate_send');

    this.tireSelectorWidth    = page.locator('#tire_selector_width');
    this.tireSelectorHeight   = page.locator('#tire_selector_height');
    this.tireSelectorDiameter = page.locator('#tire_selector_diameter');
    // <input type="submit"> dans le form#tire-selector-form (pas de button ni d'id)
    this.tireSelectorSubmit   = page.locator('#tire-selector-form input[type="submit"]');
  }

  /**
   * Navigue vers la page d'accueil Carter-Cash.
   */
  async navigate(): Promise<void> {
    await super.navigate(HomePage.URL);
  }

  /**
   * Affiche le formulaire de recherche par plaque en cliquant sur l'onglet "pièces auto".
   * À appeler avant toute interaction avec licensePlateInput.
   */
  async showLicensePlateForm(): Promise<void> {
    await this.carpartTab.click();
    await this.licensePlateInput.waitFor({ state: 'visible' });
  }

  /**
   * Remplit le champ plaque (sans soumettre — reCAPTCHA Enterprise bloque la soumission auto).
   * Affiche d'abord l'onglet si nécessaire.
   *
   * @param licensePlate - Plaque au format SIV (ex : AB-123-CD)
   */
  async fillLicensePlate(licensePlate: string): Promise<void> {
    await this.showLicensePlateForm();
    await this.licensePlateInput.fill(licensePlate);
  }

  /**
   * Sélectionne une dimension de pneu et lance la recherche.
   * L'onglet pneus est actif par défaut — pas besoin de cliquer dessus.
   *
   * ⚠️ Les selects hauteur et diamètre se chargent en AJAX après sélection de la largeur.
   * La méthode attend que chaque select ait plus d'une option avant de sélectionner.
   *
   * @param width    - Largeur en mm (ex : "205")
   * @param height   - Hauteur en % (ex : "55")
   * @param diameter - Diamètre en pouces (ex : "16")
   */
  async selectTireDimension(width: string, height: string, diameter: string): Promise<void> {
    // 1. Sélectionner la largeur
    await this.tireSelectorWidth.selectOption(width);

    // 2. Attendre que le select hauteur se charge (AJAX) — plus d'une option disponible
    await this.page.waitForFunction(
      () => (document.querySelector('#tire_selector_height') as HTMLSelectElement)?.options.length > 1,
      { timeout: 10_000 }
    );
    await this.tireSelectorHeight.selectOption(height);

    // 3. Attendre que le select diamètre se charge (AJAX)
    await this.page.waitForFunction(
      () => (document.querySelector('#tire_selector_diameter') as HTMLSelectElement)?.options.length > 1,
      { timeout: 10_000 }
    );
    await this.tireSelectorDiameter.selectOption(diameter);

    // 4. Soumettre et attendre la navigation vers la page de résultats
    await Promise.all([
      this.page.waitForURL(url => url.pathname !== '/', { timeout: 15_000 }),
      this.tireSelectorSubmit.click(),
    ]);
  }
}
