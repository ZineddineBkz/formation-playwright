/**
 * ProductDetailPage — Fiche produit Carter-Cash
 * Créé le : 2026-04-11 | Mis à jour le : 2026-04-12 (audit DOM réel)
 *
 * Contexte métier : La fiche produit est une étape clé du tunnel d'achat.
 * Le client peut choisir la quantité, ajouter le montage (pour les pneus),
 * et ajouter au panier. Une modale de confirmation s'affiche après ajout.
 *
 * Sélecteurs vérifiés par audit DOM le 2026-04-12 sur /pneus/p/205-55-r16-91V-... :
 *   #add_to_cart_add          → bouton "Ajouter au panier" (button#add_to_cart_add.detail.btn)
 *   #add_to_cart_quantity     → select quantité (name="add_to_cart[quantity]")
 *   #add_to_cart_tireMounting → checkbox montage pneu (name="add_to_cart[tireMounting]")
 *   .post-add-to-cart         → modale/bloc confirmation post-ajout
 *   a.see-cart                → lien "Voir mon panier" (dans le bloc post-ajout)
 *   button.cart.toplink       → bouton panier dans le header
 *
 * ⚠️ Aucun data-test sur carter-cash.com — les sélecteurs sont basés sur id et class.
 */

import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage.page';

export class ProductDetailPage extends BasePage {
  /** Bouton "Ajouter au panier" — id=add_to_cart_add */
  readonly addToCartButton: Locator;
  /** Select quantité */
  readonly quantityInput: Locator;
  /** Checkbox "Inclure le montage" (spécifique aux pneus) */
  readonly tireMountingCheckbox: Locator;
  /** Bouton "Mon panier" dans le header (ouvre le mini-panier) */
  readonly cartHeaderButton: Locator;
  /**
   * Bloc de confirmation post-ajout.
   * Apparaît après un clic sur "Ajouter au panier" — contient "Voir mon panier" et "Continuer".
   * Sélecteur vérifié : a.see-cart est visible=false avant ajout, visible après.
   */
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);

    // Sélecteurs vérifiés par audit DOM réel le 2026-04-12
    this.addToCartButton      = page.locator('#add_to_cart_add');
    this.quantityInput        = page.locator('#add_to_cart_quantity');
    // La checkbox .custom-control-input est interceptée par son label CSS.
    // On clique sur le label associé [for="add_to_cart_tireMounting"] qui est l'élément actif.
    this.tireMountingCheckbox = page.locator('label[for="add_to_cart_tireMounting"]');
    this.cartHeaderButton     = page.locator('button.cart.toplink');
    // Lien "Voir mon panier" — visible=false avant ajout, visible après
    this.viewCartLink         = page.locator('a.see-cart');
  }

  /**
   * Ajoute le produit au panier.
   * Attend que le lien "Voir mon panier" devienne visible (confirmation post-ajout).
   */
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
    await this.viewCartLink.waitFor({ state: 'visible', timeout: 10_000 });
  }

  /**
   * Ajoute le produit avec une quantité spécifique.
   */
  async addToCartWithQuantity(quantity: number): Promise<void> {
    await this.quantityInput.selectOption(String(quantity));
    await this.addToCartButton.click();
    await this.viewCartLink.waitFor({ state: 'visible', timeout: 10_000 });
  }

  /**
   * Ajoute un pneu avec l'option montage.
   */
  async addTireWithMounting(quantity: number): Promise<void> {
    await this.quantityInput.selectOption(String(quantity));
    // Clic sur le label (la checkbox custom-control-input est stylisée CSS — le label est cliquable)
    await this.tireMountingCheckbox.click();
    await this.addToCartButton.click();
    await this.viewCartLink.waitFor({ state: 'visible', timeout: 10_000 });
  }

  /**
   * Navigue vers le panier depuis le lien post-ajout.
   */
  async goToCart(): Promise<void> {
    await this.viewCartLink.click();
  }
}
