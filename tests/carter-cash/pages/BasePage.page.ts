/**
 * BasePage — Page Object de base Carter-Cash
 * Créé le : 2026-04-11
 *
 * Contexte métier : Classe mère dont héritent tous les Page Objects Carter-Cash.
 * Regroupe les éléments communs à toutes les pages : header, panier, navigation.
 *
 * Note Cloudflare : Carter-Cash utilise Cloudflare en production.
 * Les tests doivent tourner sur l'environnement de recette (CC_BASE_URL).
 * Si Cloudflare bloque, utiliser le script CDP (scripts/audit-carter-cash.js).
 */

import { type Page, type Locator } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;

  // --- Header ---
  /** Icône panier dans le header */
  readonly cartIcon: Locator;
  /** Compteur d'articles dans le panier (badge numérique) */
  readonly cartBadge: Locator;
  /** Lien "Mon compte" / icône profil */
  readonly accountLink: Locator;

  // --- Barre de recherche ---
  /** Champ de recherche textuelle (header) */
  readonly searchInput: Locator;
  /** Bouton de soumission de la recherche textuelle */
  readonly searchSubmit: Locator;

  constructor(page: Page) {
    this.page = page;

    // Sélecteurs vérifiés sur le DOM réel (audit 2026-04-10)
    this.cartIcon    = page.locator('[data-test="cart"]').first();
    this.cartBadge   = page.locator('[data-test="cart-quantity"]').first();
    this.accountLink = page.locator('[data-test="account"]').first();
    this.searchInput  = page.locator('#query');
    this.searchSubmit = page.locator('[data-test="search"]');
  }

  /**
   * Navigue vers l'URL passée en paramètre.
   * Utilise une URL absolue car Carter-Cash n'a pas de baseURL configurée globalement.
   */
  async navigate(url: string): Promise<void> {
    await this.page.goto(url);
  }

  /**
   * Effectue une recherche textuelle depuis la barre du header.
   */
  async searchByText(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchSubmit.click();
  }

  /**
   * Ouvre le panier.
   */
  async openCart(): Promise<void> {
    await this.cartIcon.click();
  }
}
