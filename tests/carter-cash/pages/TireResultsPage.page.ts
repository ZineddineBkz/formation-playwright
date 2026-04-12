/**
 * TireResultsPage — Page de résultats pneus Carter-Cash
 * Créé le : 2026-04-11
 *
 * Contexte métier : Après sélection d'une dimension dans le sélecteur homepage,
 * l'utilisateur est redirigé vers /pneus/{largeur}-{hauteur}-r{diamètre}.
 * Cette page liste tous les pneus disponibles pour cette dimension.
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-11 (page /pneus/205-55-r16) :
 *   h1                  → titre de la page (ex: "Pneus 205 55 R16")
 *   .catalog            → conteneur de la liste de produits
 *   a.add-to-cart       → boutons "Ajouter au panier" (un par produit)
 *   .main-price         → prix principal de chaque produit (ex: "44,90 €")
 *   .price-container    → bloc prix complet
 */

import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class TireResultsPage extends BasePage {
  /** Titre de la page (ex: "Pneus 205 55 R16") */
  readonly heading: Locator;
  /** Conteneur de la liste de produits */
  readonly productCatalog: Locator;
  /** Tous les boutons "Ajouter au panier" (un par produit) */
  readonly addToCartButtons: Locator;
  /** Tous les prix principaux affichés */
  readonly prices: Locator;

  constructor(page: Page) {
    super(page);

    // Sélecteurs vérifiés sur le DOM réel (audit 2026-04-11)
    this.heading         = page.locator('h1');
    this.productCatalog  = page.locator('.catalog');
    this.addToCartButtons = page.locator('a.add-to-cart');
    this.prices          = page.locator('.main-price');
  }

  /**
   * Retourne le nombre de produits affichés sur la page.
   * Chaque produit a exactement un bouton "Ajouter au panier".
   */
  async getProductCount(): Promise<number> {
    return this.addToCartButtons.count();
  }

  /**
   * Retourne le texte du prix d'un produit à l'index donné.
   * @param index - Position du produit (0 = premier)
   */
  async getPriceAt(index: number): Promise<string> {
    return (await this.prices.nth(index).textContent()) ?? '';
  }

  /**
   * Attend que la page de résultats soit chargée.
   * Vérifie que le catalogue et au moins un produit sont visibles.
   */
  async waitForResults(): Promise<void> {
    await this.productCatalog.waitFor({ state: 'visible' });
    await this.addToCartButtons.first().waitFor({ state: 'visible' });
  }
}
