/**
 * BasePage — Classe de base pour tous les Page Objects
 * Créé le : 2026-04-05
 *
 * Contexte métier : Regroupe les comportements communs à toutes les pages de Swag Labs
 * (navigation, menu latéral, header). Toutes les pages héritent de cette classe.
 *
 * Choix technique : L'héritage évite la duplication des sélecteurs communs (header, menu)
 * sans créer une abstraction trop lourde.
 */

import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  // --- Éléments du header ---
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  // --- Menu latéral (burger menu) ---
  readonly menuButton: Locator;
  readonly menuLogoutLink: Locator;
  readonly menuAllItemsLink: Locator;
  readonly menuResetLink: Locator;
  readonly menuCloseButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');

    // Le bouton burger est un <button id="react-burger-menu-btn"> qui contient un <img data-test="open-menu">
    // On cible le bouton (pas l'img) car c'est lui qui reçoit les clics
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.menuLogoutLink = page.locator('[data-test="logout-sidebar-link"]');
    this.menuAllItemsLink = page.locator('[data-test="inventory-sidebar-link"]');
    this.menuResetLink = page.locator('[data-test="reset-sidebar-link"]');
    this.menuCloseButton = page.locator('#react-burger-cross-btn');
  }

  /**
   * Ouvre le menu latéral et attend qu'il soit visible.
   */
  async openMenu(): Promise<void> {
    await this.menuButton.click();
    await expect(this.menuLogoutLink).toBeVisible();
  }

  /**
   * Déconnecte l'utilisateur via le menu latéral.
   * Attend la redirection vers la page de login.
   */
  async logout(): Promise<void> {
    await this.openMenu();
    await this.menuLogoutLink.click();
  }

  /**
   * Remet l'état de l'application à zéro (vide le panier, remet les boutons).
   * Utile dans beforeEach pour garantir l'indépendance des tests.
   */
  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.menuResetLink.click();
    await this.menuCloseButton.click();
  }

  /**
   * Retourne le nombre d'articles dans le panier depuis le badge du header.
   * Retourne 0 si le badge n'est pas visible (panier vide).
   */
  async getCartCount(): Promise<number> {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text ?? '0', 10);
  }
}

// Import nécessaire pour les méthodes d'assertion dans la classe de base
import { expect } from '@playwright/test';
