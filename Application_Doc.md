# JEB Incubator · Guide utilisateur

[Préparer le projet en local](DOCKER.md) · [Répéter la démonstration](Key_User_Journeys.md) · [Voir les captures hors ligne](Application_Doc.html) · [Consulter l’API](Documentation_API.md)

JEB réunit un annuaire de startups, une messagerie, des actualités et un calendrier. Un fondateur peut publier un projet et recevoir un message d’un investisseur. Un administrateur peut mettre à jour les contenus.

**Pour la démonstration, utilisez des données fictives.** Le catalogue des projets et l’annuaire de l’API sont consultables sans connexion. Seuls les deux participants peuvent lire une conversation, y répondre ou la marquer comme lue.

## Créer un compte et se connecter

1. Ouvrez [l’inscription locale](http://localhost:5173/register). Indiquez votre nom, votre adresse et un mot de passe d’au moins huit caractères. Confirmez-le, sélectionnez **Founder** ou **Investor**, puis acceptez la politique de confidentialité.
2. Ouvrez le lien de vérification reçu. En local, Docker écrit les courriels dans les journaux. Le guide [Docker](DOCKER.md) explique comment préparer la démonstration.
3. À la connexion suivante, ouvrez [Login](http://localhost:5173/login). Même si l’inscription vous a conduit à l’accueil, la connexion par mot de passe exige une adresse vérifiée.
4. Pour modifier votre profil ou votre mot de passe, ouvrez `/profile`. En cas d’oubli, demandez un lien depuis la page de connexion.

[![Page de connexion](images/login.png)](images/login.png)

## Publier un projet en tant que fondateur

1. Ouvrez `/startup` puis **Create a startup**, ou allez directement sur `/startup/create`.
2. Renseignez les quatre champs marqués d’un astérisque. Par exemple, saisissez **Atelier Nova** pour *Startup Name*, **EdTech** pour *Industry Sector*, **MVP** pour *Maturity Level* et **contact@nova.example.com** pour *Contact Email*.
3. Ajoutez une description courte et cliquez sur **Create Startup**. L’application associe votre compte à la fiche et revient à `/startup`.
4. Recherchez le projet dans `/projects-catalog`. Si la fiche tarde à apparaître, consultez le [parcours de démonstration](Key_User_Journeys.md) avant de la soumettre une seconde fois.

[![Formulaire de création de startup](images/startup-create.png)](images/startup-create.png)

Sur la [page de gestion](images/startup.png), ouvrez votre fiche dans `/startup/:id`. Cliquez sur **Modifier**, changez la description puis choisissez **Sauvegarder**. Rechargez la page pour vérifier le résultat. Un fondateur peut modifier les fiches locales associées à son compte. L’administration se charge des fiches importées de JEB et de toutes les suppressions.

## Trouver un projet et écrire au fondateur

Le catalogue est consultable sans compte. Connectez-vous avec le compte investisseur pour écrire au fondateur.

1. Dans `/projects-catalog`, choisissez **Secteurs** et **Maturité**. Plusieurs secteurs élargissent la sélection. Le critère de maturité la restreint. Effacez la recherche et les autres filtres si la liste est vide.
2. Cliquez sur **See more** pour ouvrir la fiche publique `/projects/:id`. Le bouton **Contacter** apparaît sur les cartes associées à un compte fondateur identifiable.
3. Cliquez sur **Démarrer la conversation** puis écrivez dans le fil. Pour retrouver les échanges, ouvrez `/messages`. Si le fil existe déjà, envoyez le message dans le fil lui-même.
4. Le destinataire voit un compteur de messages non lus dans la liste des conversations. L’ouverture du fil déclenche le marquage comme lu. La mise à jour de la liste peut prendre quelques secondes.

[![Catalogue des projets et filtres](images/project_catalog.png)](images/project_catalog.png)

## Administrer les contenus

Après la connexion, ouvrez `/admin`. Le tableau de bord compte les éléments chargés par le navigateur. Les listes paginées peuvent limiter les totaux affichés.

| Page | Opérations proposées |
| --- | --- |
| `/admin/startups` | Consulter, créer, modifier et supprimer une fiche |
| `/admin/news` | Gérer les articles |
| `/admin/events` | Gérer les événements |
| `/admin/users` | Rechercher un compte et modifier ses informations ou son rôle. L’API ne propose pas de suppression de compte. |

Pour les trois premières sections, `/create` ouvre le formulaire de création et `/:id` la fiche d’édition. L’espace `/startup` est réservé au rôle fondateur. L’administrateur utilise `/admin/startups`.

[![Tableau de bord d’administration](images/admin_dashboard.png)](images/admin_dashboard.png)

## Autres pages

| Besoin | Chemin |
| --- | --- |
| Découvrir l’incubateur | [Accueil](images/homepage.png) sur `/`, [présentation](images/about.png) sur `/about` |
| Consulter les actualités | [Liste](images/catalog-news.png) sur `/news-catalog`, détail sur `/news-article/:id` |
| Consulter le calendrier | [Événements](images/events-calendar.png) sur `/events-calendar` |
| Gérer les actualités avec le compte administrateur | `/news-manage` redirige vers `/admin/news` |
| Lire la politique de confidentialité | `/privacy-policy` |

Les captures proviennent du dossier [images](images/). Le contenu affiché dépend des données locales. Le [routeur React](frontend/src/routes.jsx) définit les pages et la [référence API](Documentation_API.md) distingue les restrictions de l’interface des contrôles du serveur.
