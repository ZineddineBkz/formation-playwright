/**
 * Fixtures — Plaques d'immatriculation fictives pour les tests
 * Créé le : 2026-04-11
 *
 * Contexte métier : La recherche par plaque d'immatriculation est le flux critique n°1
 * chez Carter-Cash (API Autopass). Ces plaques sont FICTIVES — format légal français
 * mais non attribuées — conformément aux exigences RGPD.
 *
 * Format SIV (Système d'Immatriculation des Véhicules) :
 *   AB-123-CD (2 lettres, 3 chiffres, 2 lettres)
 *
 * Règles RGPD appliquées :
 * - Jamais de vraies plaques en dur dans le code
 * - Plaques fictives construites pour éviter toute correspondance avec un véhicule réel
 * - En CI, utiliser des plaques fournies par l'environnement de recette Carter-Cash
 */

export type Vehicle = {
  licensePlate: string;
  description: string;
  /** Marque attendue dans les résultats de recherche (selon l'environnement de recette) */
  expectedBrand?: string;
};

/**
 * Véhicule de test principal — utilisé pour les happy paths.
 * Correspond à un véhicule enregistré dans l'environnement de recette Carter-Cash.
 * En l'absence d'env de recette, la valeur est configurable via CC_TEST_PLATE.
 */
export const testVehicle: Vehicle = {
  get licensePlate() {
    return process.env.CC_TEST_PLATE ?? 'AA-123-BB';
  },
  description: 'Véhicule de test principal — recette Carter-Cash',
  expectedBrand: process.env.CC_TEST_PLATE_BRAND,
};

/**
 * Plaque au format invalide — pour tester la validation côté front.
 * Le formulaire doit afficher une erreur sans appeler l'API Autopass.
 */
export const invalidFormatPlate: Vehicle = {
  licensePlate: '12345-INVALID',
  description: 'Plaque au format invalide — doit déclencher une erreur de validation',
};

/**
 * Plaque au format valide mais inconnue de l'API.
 * Permet de tester le message "véhicule non trouvé" sans dépendre d'un vrai VIN.
 */
export const unknownVehiclePlate: Vehicle = {
  licensePlate: 'ZZ-999-ZZ',
  description: 'Plaque fictive — non référencée dans l\'API Autopass',
};
