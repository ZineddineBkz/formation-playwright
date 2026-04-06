/**
 * InventoryPage — Page Object pour le catalogue produits
 * Créé le : 2026-04-05
 *
 * Contexte métier : Page principale après connexion. Affiche l'ensemble des produits
 * avec tri, accès aux fiches détail et ajout au panier.
 *
 * Sélecteurs : Swag Labs utilise data-test sur tous les éléments interactifs.
 * Les boutons "Add to cart" ont un data-test dynamique basé sur le slug produit
 * (ex: add-to-cart-sauce-labs-backpack).
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class InventoryPage extends BasePage {
  readonly sortDropdown: Locator;
  readonly inventoryContainer: Locator;
  readonly inventoryItems: Locator;

  constructor(page: Page) {
    super(page);

    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.inventoryContainer = page.locator('[data-test="inventory-container"]');
    // Chaque article du catalogue
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
  }

  /**
   * Attend que le catalogue soit chargé et visible.
   */
  async waitForPageLoad(): Promise<void> {
    await expect(this.inventoryContainer).toBeVisible();
  }

  /**
   * Trie les produits selon l'option choisie.
   * @param sortValue — valeur du select ('az', 'za', 'lohi', 'hilo')
   */
  async sortBy(sortValue: string): Promise<void> {
    await this.sortDropdown.selectOption(sortValue);
  }

  /**
   * Retourne la liste des noms de produits affichés dans l'ordre courant.
   * Utile pour vérifier l'ordre après un tri.
   */
  async getProductNames(): Promise<string[]> {
    const nameLocators = this.page.locator('[data-test="inventory-item-name"]');
    return nameLocators.allTextContents();
  }

  /**
   * Retourne la liste des prix des produits affichés dans l'ordre courant.
   * Les prix sont retournés sous forme de nombres (sans le symbole $).
   */
  async getProductPrices(): Promise<number[]> {
    const priceLocators = this.page.locator('[data-test="inventory-item-price"]');
    const texts = await priceLocators.allTextContents();
    return texts.map((t) => parseFloat(t.replace('$', '')));
  }

  /**
   * Ajoute un produit au panier depuis la liste catalogue.
   * @param productSlug — slug du produit (ex: 'sauce-labs-backpack')
   */
  async addToCartBySlug(productSlug: string): Promise<void> {
    const button = this.page.locator(`[data-test="add-to-cart-${productSlug}"]`);
    await button.click();
  }

  /**
   * Supprime un produit du panier depuis la liste catalogue.
   * (Le bouton devient "Remove" après ajout au panier.)
   * @param productSlug — slug du produit
   */
  async removeFromCartBySlug(productSlug: string): Promise<void> {
    const button = this.page.locator(`[data-test="remove-${productSlug}"]`);
    await button.click();
  }

  /**
   * Navigue vers la fiche détail d'un produit en cliquant sur son nom.
   * @param productName — nom exact du produit tel qu'affiché
   */
  async clickOnProduct(productName: string): Promise<void> {
    await this.page.locator('[data-test="inventory-item-name"]', { hasText: productName }).click();
  }

  /**
   * Retourne le nombre de produits affichés dans le catalogue.
   */
  async getProductCount(): Promise<number> {
    return this.inventoryItems.count();
  }
}
