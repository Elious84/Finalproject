# JEB Incubator · Référence API

[Contrat OpenAPI 3.1](openapi.yaml) · [Démarrage local](DOCKER.md) · [Parcours illustré](Application_Doc.md)

La SPA React appelle l’API Laravel 12. L’API lit les tables PostgreSQL locales, notamment `jeb_users` et `jeb_startups`. L’import JEB est séparé. Les routes d’images peuvent appeler le service JEB externe.

Le fichier [openapi.yaml](openapi.yaml) décrit les opérations, les paramètres, les corps de requête et les permissions. Les exemples ci-dessous s’utilisent sur une base locale de démonstration avec des données fictives.

## Adresses et conventions

- Le serveur Laravel écoute par défaut sur `http://localhost:8000` avec Docker. Sa sonde de disponibilité est `GET /up`.
- Les chemins des tableaux sont relatifs à `/api`. Par exemple, le catalogue se trouve à `http://localhost:8000/api/jeb/startups`.
- Définir `VITE_API_BASE_URL` avec l’origine du serveur seule. Les [services React](frontend/src/services/) ajoutent `/api`. Hors Docker, [api.js](frontend/src/config/api.js) utilise le port 8001 par défaut.
- Envoyer `Accept: application/json` et, pour les données JSON, `Content-Type: application/json`. Les fichiers passent en `multipart/form-data`.
- Sur les routes Sanctum, transmettre `Authorization: Bearer <jeton>`. Sans jeton valide, une requête JSON reçoit `401`. Ne pas consigner de jetons dans les exemples ou les journaux partagés.

## Session et compte

| Méthode et chemin | Accès actuel | Requête et résultat |
| --- | --- | --- |
| `POST /register` | Public | `name`, `email`, `password`, `password_confirmation`, `role` obligatoire (`founder` ou `investor`) et éventuellement `firstname`. `201` avec `data.user` et `data.token`. |
| `GET /email/verify/{id}/{hash}` | Lien du courriel | Ouvrir le lien reçu. `200` à la première vérification, `400` si le compte est déjà vérifié ou le lien invalide, `404` si le compte est introuvable. |
| `POST /email/resend-verification` | Public | Renvoyer la notification pour `email`. |
| `POST /login` | Public | `email` et `password`. `200` avec `data.token` et `data.user`. `422` si identifiants refusés ou adresse non vérifiée. |
| `GET /user` | Sanctum | Profil courant dans `data.user`. |
| `PUT /user/profile` | Sanctum | Mise à jour partielle des coordonnées et de la biographie. |
| `POST` ou `DELETE /user/avatar` | Sanctum | Envoyer le fichier `avatar` de 2 Mio maximum, ou retirer l’image. |
| `PUT /user/password` | Sanctum | `current_password`, `new_password` et `new_password_confirmation`. |
| `POST /logout` | Sanctum | `200`. Révoque tous les jetons de ce compte. |
| `POST /forgot-password` | Public | Demande de lien pour `email`. |
| `GET /reset-password/{token}` | Lien du courriel | Formulaire HTML servi par Laravel. |
| `POST /reset-password` | Public | `token`, `email`, `password` et `password_confirmation`. |

La validation limite le nom à 255 caractères et impose au moins 8 caractères pour le mot de passe d’inscription. Un rôle absent ou invalide, y compris `admin`, produit `422`. Si l’adresse figure déjà dans la base, l’inscription peut compléter la fiche uniquement si elle n’a pas de mot de passe et si le rôle initial est absent ou identique au rôle demandé. Le serveur renvoie alors `201`, sinon `422`. Les [tests d’inscription](backend/tests/Feature/RegistrationInputTest.php) détaillent ces cas.

L’inscription ouvre immédiatement une session, même avant la vérification de l’adresse. La connexion par mot de passe exige ensuite une adresse vérifiée. Le menu de déconnexion demande la révocation des jetons avec `POST /logout` et efface la session du navigateur. Si le serveur est inaccessible, seule la suppression locale est garantie.

## Droits d’écriture

Les [tests d’autorisation](backend/tests/Feature/WriteAuthorizationTest.php) distinguent l’absence de jeton valide (`401`) et des droits insuffisants (`403`). Les lectures du catalogue et de l’annuaire restent publiques.

| Opération | Qui peut l’effectuer |
| --- | --- |
| Créer une startup | Fondateur pour son propre compte ou administrateur |
| Modifier une startup | Fondateur associé à la fiche locale ou administrateur. Les fiches importées de JEB sont réservées à l’administration. |
| Supprimer une startup | Administrateur |
| Créer, modifier ou supprimer une actualité ou un événement | Administrateur |
| Modifier un compte via `/jeb/users/{userId}` ou enregistrer une image JEB via `/jeb/images/download/…` | Administrateur |
| Lire un fil, envoyer un message ou marquer le fil comme lu | L’un des deux participants, quel que soit son rôle |

## Catalogue et publication

### Rechercher une startup

```bash
curl -sS -H 'Accept: application/json' \
  'http://localhost:8000/api/jeb/startups?sector=EdTech,FinTech&maturity=MVP&skip=0&limit=10'
```

La liste est triée par nom. Par défaut, `skip=0` et `limit=100`. Le contrôleur accepte plusieurs valeurs séparées par une virgule pour `sector`, `maturity` et `location` (adresse). `search` porte sur le nom, la description et le secteur. Les valeurs d’un filtre sont alternatives, les filtres différents se cumulent.

La [page du catalogue](frontend/src/pages/ProjectsCatalog.jsx) charge la liste par défaut puis applique ses propres filtres dans React. Tester les paramètres HTTP vérifie la logique du serveur. Le filtrage de la page demande un contrôle dans le navigateur.

**Extrait de réponse `200`**

```json
{"data":[{"id":12,"jeb_id":42,"name":"Atelier Nova","sector":"EdTech","maturity":"MVP","imported":false,"founders":[{"id":7,"name":"Lina"}]}]}
```

La liste est dans `data`. Le détail `GET /jeb/startups/{startupId}` renvoie directement l’objet, en cherchant d’abord par `jeb_id` puis par `id`. Dans ces deux réponses, `imported: true` désigne une fiche importée de JEB. Les identifiants de ses fondateurs proviennent d’un annuaire externe. Pour la liste personnelle, `GET /jeb/founders/{founderId}/startups` utilise l’identifiant local `jeb_users.id` et renvoie les fiches locales associées, hors imports JEB.

### Créer une startup

Dans le même terminal, affecter à `USER_ID` l’entier `data.user.id` reçu après connexion et à `TOKEN` la valeur `data.token` du compte fondateur local.

```bash
curl -sS -i -X POST 'http://localhost:8000/api/jeb/startups' \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -H "Authorization: Bearer ${TOKEN:?Renseigner TOKEN}" \
  --data-binary @- <<JSON
{
  "name": "Atelier Nova",
  "email": "contact@nova.example.com",
  "sector": "EdTech",
  "maturity": "MVP",
  "user_id": ${USER_ID:?Renseigner USER_ID}
}
JSON
```

Quatre champs sont obligatoires en plus du rattachement à un compte existant. Il faut fournir `name` et `email` (255 caractères maximum), `sector` et `maturity` (100 maximum). Choisir exactement un des deux formats de rattachement.

- `user_id` désigne un compte existant par son identifiant local.
- `founders` est un tableau non vide d’objets contenant `userId`, `name`, `email` et éventuellement `role`. Chaque identifiant doit exister et ne figurer qu’une fois. Le serveur prend le nom et l’adresse de chaque membre dans sa fiche de compte.

Dans les deux formats, un fondateur ne peut associer que son propre compte. L’administration peut en associer plusieurs.

**Extrait de réponse `201`**

```json
{"success":true,"data":{"id":12,"jeb_id":42,"name":"Atelier Nova","founders":[{"id":7,"name":"Lina"}]},"message":"Startup créée avec succès"}
```

**Exemple sans `name` avec la langue par défaut de Laravel, réponse `422`**

```json
{"success":false,"errors":{"name":["The name field is required."]}}
```

Un format de rattachement invalide, un doublon ou un identifiant inconnu produisent `422`. Pour modifier une fiche, utiliser `PUT /jeb/startups/{startupId}` avec les champs à changer. Le serveur vérifie les droits à partir des fondateurs enregistrés. Cette opération ne transfère pas la fiche à un autre compte.

Le [service de cache](backend/app/Services/JebCacheService.php) conserve les listes de startups jusqu’à 600 secondes. Une création, modification ou suppression invalide les listes côté serveur. Chaque profil a son propre [cache de navigateur](frontend/src/services/cacheService.js). La page `/projects-catalog` interroge directement l’API à l’ouverture puis toutes les cinq minutes. Pour actualiser la liste immédiatement après une publication sur un autre profil, recharger cette page.

## Messagerie

Toutes les routes ci-dessous exigent un jeton Sanctum. Le stockage associe un fil dans `jeb_messages` à ses messages dans `jeb_message_contents`.

| Méthode et chemin | Requête et résultat |
| --- | --- |
| `GET /jeb/direct-messages` | Tableau des fils du compte. `user2` représente l’interlocuteur et `unread_count` les non-lus du compte courant. |
| `POST /jeb/direct-messages` | `{"user_id":7}` vise l’identifiant local du destinataire. `201` pour un nouveau fil, `200` pour un fil réutilisé. `initial_message` est pris en compte uniquement à la création. |
| `GET /jeb/direct-messages/{directMessageId}/messages` | Tableau chronologique. Cette lecture ne remet pas le compteur à zéro. |
| `POST /jeb/direct-messages/{directMessageId}/messages` | `{"content":"Peut-on voir une démo ?"}` renvoie le message en `201` et incrémente le compteur du destinataire. |
| `POST /jeb/direct-messages/{directMessageId}/read` | Remet le compteur du participant à zéro et renvoie `{"status":"ok"}`. |

Le [contrôleur](backend/app/Http/Controllers/JebMessageController.php) limite la liste aux participants. Sur un fil identifié, la lecture, l’envoi et le marquage comme lu renvoient `403` à tout tiers, même administrateur, et `404` si le fil n’existe pas. Les [tests de confidentialité](backend/tests/Feature/MessagePrivacyTest.php) contrôlent ces trois opérations.

## Contenus, utilisateurs et images

Les listes suivantes prennent `skip` et `limit`. Seule la liste des startups enveloppe le tableau dans `data`. Pour une actualité ou un événement avec image, utiliser le champ `image` en multipart, limité à 5 Mio.

| Ressource | Opérations déclarées sous `/api/jeb` | Identifiant |
| --- | --- | --- |
| `/startups` | Liste et détail GET, création POST, modification PUT, suppression DELETE | `jeb_id` ou `id` |
| `/news` | Liste et détail GET, création et modification POST, suppression DELETE | Détail par `id`, modification et suppression par `jeb_id` |
| `/events` | Liste et détail GET, création et modification POST, suppression DELETE | `jeb_id`, repli sur `id` à la suppression |
| `/users` | Liste et détail GET, recherche GET par `/users/email/{email}`, modification POST | `jeb_id` |
| `/investors`, `/partners` | Liste et détail GET | `jeb_id` |

Les chemins `GET /jeb/images/…` fournissent des octets d’image et `POST /jeb/images/download/…` enregistre une copie sur le disque public du serveur. Ils utilisent la configuration de l’API JEB externe. Le formulaire `POST /contact` demande `name`, `email` et `message`. En mode local, le pilote de courriel `log` ne garantit aucune livraison.

L’inventaire complet figure dans [openapi.yaml](openapi.yaml), y compris les routes techniques de compte. Pour le contrôler, comparer [routes/api.php](backend/routes/api.php) et le résultat de `docker compose exec backend php artisan route:list --path=api`. Les requêtes génériques CORS et la réponse de repli `404` sont hors du contrat métier.
