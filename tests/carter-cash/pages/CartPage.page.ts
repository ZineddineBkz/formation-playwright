/**
 * CartPage — Page panier Carter-Cash
 * Créé le : 2026-04-11
 *
 * Contexte métier : Le panier est l'étape intermédiaire entre la fiche produit
 * et le tunnel de commande. Le client peut modifier les quantités, supprimer
 * des articles, et passer à la caisse.
 *
 * Note : Les sélecteurs du panier Carter-Cash n'ont pas été audités directement
 * (page non atteinte lors de l'audit du 2026-04-10 — connexion requise).
 * Les sélecteurs ci-dessous utilisent des patterns sémantiques robustes
 * (getByRole, aria-label) en fallback. À VÉRIFIER lors du premier run.
 *
 * Si un sélecteur échoue : lancer l'audit DOM depuis le panier via
 *   node scripts/audit-carter-cash.js
 * et mettre à jour ce fichier.
 */

import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class CartPage extends BasePage {
  /** Conteneur principal du panier */
  readonly cartContainer: Locator;
  /** Liste des articles dans le panier (chaque article = un item) */
  readonly cartItems: Locator;
  /** Bouton "Passer la commande" / "Commander" */
  readonly checkoutButton: Locator;
  /** Lien "Continuer mes achats" (retour catalogue) */
  readonly continueShoppingLink: Locator;

  constructor(page: Page) {
    super(page);

    // Sélecteurs sémantiques — à valider par audit DOM sur la vraie page panier
    // Priorité : data-test > role > aria-label
    this.cartContainer       = page.locator('[data-test="cart"]').first();
    this.cartItems           = page.locator('[data-test="cart-item"]');
    // "Commander" ou "Passer la commande" — getByRole est robuste à la traduction
    this.checkoutButton      = page.getByRole('link', { name: /commander|passer la commande/i });
    this.continueShoppingLink = page.getByRole('link', { name: /continuer/i });
  }

  /**
   * Retourne le nombre d'articles dans le panier.
   */
  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /**
   * Navigue vers la page commande (checkout).
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
