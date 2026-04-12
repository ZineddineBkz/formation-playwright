/**
 * Fixtures — Utilisateurs de test Carter-Cash
 * Créé le : 2026-04-11
 *
 * Contexte métier : Carter-Cash utilise Auth0 pour l'authentification.
 * Les credentials sont lus depuis les variables d'environnement (fichier .env).
 *
 * IMPORTANT — Lazy getters :
 * Les propriétés email et password utilisent des getters pour que process.env
 * soit lu au moment de l'appel dans le test, et non à l'import du module.
 * Cela garantit que le .env est déjà chargé par Playwright au moment de la lecture.
 */

/** Type utilisateur Carter-Cash — authentification Auth0 par email */
export type CCUser = {
  email: string;
  password: string;
  description: string;
};

/**
 * Compte de test Carter-Cash — parcours nominal.
 * Correspond à un compte actif sur l'environnement de recette.
 * Credentials lus depuis CC_TEST_EMAIL et CC_TEST_PASSWORD dans .env.
 */
export const ccStandardUser: CCUser = {
  get email() { return process.env.CC_TEST_EMAIL!; },
  get password() { return process.env.CC_TEST_PASSWORD!; },
  description: 'Utilisateur Carter-Cash — compte de recette nominal',
};
