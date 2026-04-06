/**
 * Fixtures — Données de test Swag Labs
 * Créé le : 2026-04-05
 *
 * Contexte métier : Centralise toutes les données nécessaires aux scénarios de test.
 * Aucune donnée de test ne doit être codée en dur dans les fichiers .spec.ts.
 *
 * Principes :
 * - Les données reflètent des cas représentatifs (valides, invalides, limites)
 * - Les noms de produits correspondent exactement au catalogue Swag Labs
 */

/**
 * Informations de livraison valides pour le tunnel de commande.
 */
export const validShippingInfo = {
  firstName: 'Jean',
  lastName: 'Dupont',
  postalCode: '75001',
};

/**
 * Cas de formulaire invalide — tous les champs vides.
 * Permet de vérifier les messages d'erreur de validation.
 */
export const emptyShippingInfo = {
  firstName: '',
  lastName: '',
  postalCode: '',
};

/**
 * Cas de formulaire partiellement rempli — code postal manquant.
 */
export const missingPostalCode = {
  firstName: 'Jean',
  lastName: 'Dupont',
  postalCode: '',
};

/**
 * Produits disponibles dans le catalogue Swag Labs.
 * Les noms doivent correspondre exactement à ceux affichés sur le site.
 */
export const products = {
  backpack: {
    name: 'Sauce Labs Backpack',
    price: 29.99,
  },
  bikeLight: {
    name: 'Sauce Labs Bike Light',
    price: 9.99,
  },
  boltTShirt: {
    name: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
  },
  fleeceJacket: {
    name: 'Sauce Labs Fleece Jacket',
    price: 49.99,
  },
  onesie: {
    name: 'Sauce Labs Onesie',
    price: 7.99,
  },
  redTShirt: {
    name: 'Test.allTheThings() T-Shirt (Red)',
    price: 15.99,
  },
} as const;

/**
 * Options de tri disponibles dans le menu déroulant du catalogue.
 * Les valeurs correspondent aux options du select HTML.
 */
export const sortOptions = {
  nameAZ: 'az',
  nameZA: 'za',
  priceLowHigh: 'lohi',
  priceHighLow: 'hilo',
} as const;
