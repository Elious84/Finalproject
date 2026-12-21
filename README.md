# JEB Incubator

Les fondateurs publient leurs startups, les investisseurs les recherchent et les contactent, et les administrateurs gèrent les contenus. L’interface React 19 et Vite appelle une API Laravel 12 avec Sanctum et PostgreSQL 16.

## Présenter les tests

Depuis la racine du projet, avec Docker Compose et Python 3.9 ou une version plus récente, lancer le support.

```sh
./scripts/test demo
```

Ouvrir [le tableau de bord local](http://127.0.0.1:8765/). Chaque écran correspond aux diapositives 7, 8, 17 ou 18. **Run tests** relance la série sélectionnée. Les flèches du clavier permettent de passer à la suivante ou de revenir en arrière. Garder le terminal ouvert pendant la présentation.

**Sans Docker ou sans réseau**, ouvrir directement [presentation/tests.html](presentation/tests.html) dans un navigateur. Ce fichier unique contient les résultats enregistrés et le détail des tests. Il fonctionne aussi sur une clé USB.

- [PowerPoint avec notes et liens vers les tests](presentation/JEB_Incubator_Results.pptx) · [PDF de secours](presentation/JEB_Incubator_Results.pdf)
- [Déroulé, résultats et commandes](TESTS.md) · [Sorties des outils](presentation/verification.txt)

## Montrer l’application

La démo des tests fonctionne indépendamment de cette étape. Pour présenter également le site avec des données fictives, démarrer la pile de développement.

```sh
docker compose up -d --build
```

Attendre que [la sonde Laravel](http://localhost:8000/up) réponde. Créer ensuite les trois comptes de démonstration. Conserver les mots de passe générés en privé, ils ne s’affichent qu’à la création des comptes.

```sh
docker compose exec backend php artisan db:seed --class=DemoAccountsSeeder
```

Ouvrir [la connexion](http://localhost:5173/login) et suivre le [parcours de démonstration](Key_User_Journeys.md). Utiliser deux profils de navigateur distincts pour le fondateur et l’investisseur.

## Documentation

- [Guide illustré](Application_Doc.md) · [Version HTML](Application_Doc.html)
- [Démarrage, comptes et configuration](DOCKER.md) · [Backend](backend/README.md) · [Frontend](frontend/README.md)
- [Référence API et exemples](Documentation_API.md) · [OpenAPI 3.1](openapi.yaml)
