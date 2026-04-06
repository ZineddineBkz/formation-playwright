/**
 * ProductDetailPage — Page Object pour la fiche produit
 * Créé le : 2026-04-05
 *
 * Contexte métier : Page de détail d'un article. Affiche le nom, la description,
 * le prix et permet l'ajout au panier ou le retour au catalogue.
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class ProductDetailPage extends BasePage {
  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productPrice: Locator;
  readonly productImage: Locator;
  readonly addToCartButton: Locator;
  readonly removeFromCartButton: Locator;
  readonly backToProductsButton: Locator;

  constructor(page: Page) {
    super(page);

    this.productName = page.locator('[data-test="inventory-item-name"]');
    this.productDescription = page.locator('[data-test="inventory-item-desc"]');
    this.productPrice = page.locator('[data-test="inventory-item-price"]');
    this.productImage = page.locator('[data-test="item-sauce-labs-backpack-img"]');
    this.addToCartButton = page.locator('[data-test^="add-to-cart"]');
    this.removeFromCartButton = page.locator('[data-test^="remove"]');
    this.backToProductsButton = page.locator('[data-test="back-to-products"]');
  }

  /**
   * Retourne le nom du produit affiché sur la fiche.
   */
  async getName(): Promise<string> {
    return (await this.productName.textContent()) ?? '';
  }

  /**
   * Retourne le prix du produit sous forme de nombre (sans le symbole $).
   */
  async getPrice(): Promise<number> {
    const text = (await this.productPrice.textContent()) ?? '0';
    return parseFloat(text.replace('$', ''));
  }

  /**
   * Ajoute le produit au panier depuis la fiche détail.
   */
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  /**
   * Supprime le produit du panier depuis la fiche détail.
   */
  async removeFromCart(): Promise<void> {
    await this.removeFromCartButton.click();
  }

  /**
   * Retourne au catalogue via le bouton "Back to products".
   */
  async goBackToInventory(): Promise<void> {
    await this.backToProductsButton.click();
  }
}
