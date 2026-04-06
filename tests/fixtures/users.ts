/**
 * Fixtures — Utilisateurs de test Swag Labs
 * Créé le : 2026-04-05
 *
 * Contexte métier : Saucedemo propose plusieurs comptes avec des comportements intentionnellement
 * différents pour couvrir les cas nominaux, d'erreur et de performance.
 *
 * Les credentials sont lus depuis les variables d'environnement (fichier .env).
 *
 * IMPORTANT — Lazy getters :
 * Les propriétés username et password utilisent des getters pour que process.env
 * soit lu au moment de l'appel dans le test, et non à l'import du module.
 * Cela garantit que le .env est déjà chargé par Playwright au moment de la lecture.
 */

export type User = {
  username: string;
  password: string;
  description: string;
};

/**
 * Utilisateur nominal — parcours complet sans anomalie.
 * À utiliser pour tous les tests de flux heureux (happy path).
 */
export const standardUser: User = {
  get username() { return process.env.STANDARD_USER!; },
  get password() { return process.env.TEST_PASSWORD!; },
  description: 'Utilisateur standard — parcours nominal',
};

/**
 * Utilisateur bloqué — la connexion échoue avec un message d'erreur explicite.
 * À utiliser pour tester la gestion des comptes désactivés.
 */
export const lockedOutUser: User = {
  get username() { return process.env.LOCKED_OUT_USER!; },
  get password() { return process.env.TEST_PASSWORD!; },
  description: 'Utilisateur bloqué — connexion refusée',
};

/**
 * Utilisateur avec bugs UI — images cassées, comportements erratiques.
 * À utiliser pour tester la robustesse des assertions visuelles.
 */
export const problemUser: User = {
  get username() { return process.env.PROBLEM_USER!; },
  get password() { return process.env.TEST_PASSWORD!; },
  description: 'Utilisateur problématique — UI dégradée',
};

/**
 * Utilisateur avec performance dégradée — navigation lente mais fonctionnelle.
 * À utiliser pour tester les timeouts et la stabilité sous latence.
 */
export const performanceGlitchUser: User = {
  get username() { return process.env.PERFORMANCE_GLITCH_USER!; },
  get password() { return process.env.TEST_PASSWORD!; },
  description: 'Utilisateur performance — navigation lente',
};
