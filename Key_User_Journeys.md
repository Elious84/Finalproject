# Démonstration · Du projet au premier message

[Guide illustré](Application_Doc.md) · [Préparation locale](DOCKER.md) · [Référence de l’API](Documentation_API.md)

## Avant de commencer

- Préparer les trois comptes vérifiés de [DemoAccountsSeeder](backend/database/seeders/DemoAccountsSeeder.php) avec les instructions Docker. Le jeu de contenus de `DemoDataSeeder` seul ne crée aucun compte.
- Utiliser deux profils de navigateur distincts pour le fondateur et l’investisseur. Deux onglets du même profil partagent la session. Choisir des profils sans l’option de simulation `USE_MOCK_API`.
- Garder l’onglet **Réseau** des outils de développement disponible pour lire les statuts HTTP. Éviter d’afficher les mots de passe et les jetons à l’écran.

## Parcours à montrer

| Étape | Action dans l’interface | Résultat à vérifier |
| --- | --- | --- |
| 1. Fondateur | Se connecter sur `/login` avec le compte vérifié. | L’accueil s’ouvre. |
| 2. Publication | Ouvrir `/startup/create`. Saisir un nom inédit, par exemple *Atelier Nova*, puis *EdTech*, *MVP* et `contact@nova.example.com`. Valider. Rouvrir la fiche depuis `/startup`, ajouter une description et enregistrer. | `POST /api/jeb/startups` répond `201`. Relever `data.jeb_id`. La modification par `PUT` répond `200` et persiste après rechargement. |
| 3. Investisseur | Se connecter dans le second profil. Ouvrir `/projects-catalog`, choisir *EdTech* et *MVP*. | La carte du projet comporte **Contacter** près du nom du fondateur. Les filtres portent sur la liste chargée dans React. |
| 4. Premier contact | Cliquer sur **Contacter** puis **Démarrer la conversation**. Dans le fil, envoyer « Peut-on voir une démo ? ». | Le fil est créé ou réutilisé. L’envoi dans le fil répond `201`. |
| 5. Réponse | Dans le premier profil, ouvrir `/messages` sans sélectionner le fil. Observer le compteur, puis ouvrir le fil et répondre. | Le compteur revient à zéro après actualisation. L’investisseur reçoit la réponse. Le fil est interrogé toutes les 3 s, la liste toutes les 10 s. |
| 6. Administration | Avec le troisième compte, ouvrir `/admin`, puis un article, un événement et la fiche d’un compte fictif. | Montrer une modification, la sauvegarder et contrôler la valeur après rechargement. La suppression de compte reste incomplète. |

### Si la nouvelle fiche manque dans la liste

La réponse `201` confirme l’insertion. Ne pas recréer la fiche.

- Consulter la liste personnelle `/startup` ou ouvrir `/projects/<jeb_id>` avec la valeur reçue à l’étape 2. Ces pages ne dépendent pas du cache du catalogue.
- Effacer les filtres et la recherche. React filtre les 100 premières fiches reçues par défaut.
- Si le second profil avait déjà ouvert le catalogue, recharger `/projects-catalog`. Le serveur invalide son cache lors de la publication et la page du catalogue interroge directement l’API à chaque ouverture. Une page laissée ouverte se rafraîchit toutes les cinq minutes.

Les fiches d’exemple sans compte de fondateur associé ne permettent pas la prise de contact. Pour cet échange, utiliser la fiche de l’étape 2.

## Quatre cas d’erreur à distinguer

| Essai | Comportement du prototype |
| --- | --- |
| Mauvais mot de passe | La connexion échoue avec `422`. |
| Nom de startup vide | Le navigateur bloque l’envoi. Une requête du fondateur authentifié sans `name` produit `422` et `errors.name`. |
| Investisseur sur `/admin` | React redirige vers `/`. Sans session, la destination est `/login`. Les [tests de l’API](backend/tests/Feature/WriteAuthorizationTest.php) vérifient séparément le refus des écritures administratives avec `403` pour les autres rôles et `401` sans jeton. |
| Déconnexion puis accès au profil | Après déconnexion, `/profile` redirige vers `/login`. L’appel `POST /api/logout` révoque les jetons du compte. Avec un jeton révoqué, `GET /api/user` renvoie `401`. |

Les [scénarios Playwright](backend/tests/E2E/journey.spec.js) vérifient par HTTP la publication, les échanges et les compteurs. Dans Chromium, ils couvrent la connexion du fondateur, la création et l’édition de sa fiche, les filtres du catalogue et la redirection de l’investisseur hors de `/admin`. Avant l’oral, répéter aussi la conversation dans les deux fenêtres pour voir le badge à l’écran et vérifier les actions d’administration.
