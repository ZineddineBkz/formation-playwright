/**
 * stores.ts — Données de test pour la sélection de magasin
 * Créé le : 2026-04-12
 *
 * Contexte métier : Carter-Cash est présent en France, Espagne, Italie et Maroc.
 * Les codes postaux utilisés pour la recherche de magasins varient par pays.
 *
 * Priorité de résolution du code postal :
 *   1. CC_TEST_POSTAL_CODE dans .env (surcharge manuelle, recette comprise)
 *   2. Code postal par défaut du pays détecté depuis CC_BASE_URL
 *   3. Fallback sur Paris (France) si aucun pays reconnu
 *
 * Pour surcharger en recette : ajouter CC_TEST_POSTAL_CODE=<code> dans .env
 */

/** Codes postaux par défaut pour les pays Carter-Cash (grandes villes, bonne couverture magasins) */
const COUNTRY_POSTAL_CODES: Record<string, string> = {
  fr: '59650',  // Villeneuve-d'Ascq — France (dense réseau Carter-Cash Nord)
  es: '28001',  // Madrid — Espagne
  it: '20121',  // Milan — Italie
  ma: '20250',  // Casablanca — Maroc
};

/**
 * Détecte le pays depuis CC_BASE_URL et retourne le code postal adapté.
 *
 * Exemples :
 *   https://www.carter-cash.com   → 'fr' → '75001'
 *   https://www.carter-cash.es    → 'es' → '28001'
 *   https://recette.carter-cash.it → 'it' → '20121'
 */
function detectCountryCode(): string {
  const baseUrl = process.env.CC_BASE_URL ?? '';
  if (baseUrl.endsWith('.es') || baseUrl.includes('.es/')) return 'es';
  if (baseUrl.endsWith('.it') || baseUrl.includes('.it/')) return 'it';
  if (baseUrl.endsWith('.ma') || baseUrl.includes('.ma/')) return 'ma';
  return 'fr'; // carter-cash.com = France par défaut
}

/**
 * Code postal à utiliser pour la recherche de magasins dans les tests.
 * Utilise CC_TEST_POSTAL_CODE en priorité, sinon le défaut du pays détecté.
 *
 * Utilisation dans les specs :
 *   import { defaultPostalCode } from '../../../fixtures/stores';
 *   await modal.ensureStoreSelected(defaultPostalCode);
 */
export const defaultPostalCode = {
  get value(): string {
    return process.env.CC_TEST_POSTAL_CODE ?? COUNTRY_POSTAL_CODES[detectCountryCode()];
  },
};
