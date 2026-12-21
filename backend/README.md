# API Laravel de JEB

Les commandes de [démarrage Docker](../DOCKER.md) et de [vérification](../TESTS.md) se lancent depuis la racine du dépôt. La version testée utilise PHP 8.3, Laravel 12, Sanctum et PostgreSQL 16.

| Besoin | Point d’entrée |
| --- | --- |
| Identifier une route et son middleware | [routes/api.php](routes/api.php) et [bootstrap/app.php](bootstrap/app.php) |
| Comprendre les comptes et les jetons | [Contrôleurs Auth](app/Http/Controllers/Auth) et [JebUser](app/Models/JebUser.php) |
| Lire ou modifier le catalogue | [JebDataController](app/Http/Controllers/Api/JebDataController.php) et [JebCacheService](app/Services/JebCacheService.php) |
| Suivre les fils et les non-lus | [JebMessageController](app/Http/Controllers/JebMessageController.php) |
| Préparer la base | [Schéma initial](jeb_schema.sql), [migrations](database/migrations) puis [seeders](database/seeders) |
| Rejouer un cas d’entrée | [Tests d’intégration](tests/Feature) et [tests unitaires](tests/Unit) |

Le schéma initial fournit les tables métier complétées par les migrations. Une base SQLite vierge ne reproduit pas cet environnement. Le lanceur de tests charge le schéma sur PostgreSQL et isole les tests de base par transaction.

Pour inspecter les routes de la pile locale, exécuter depuis la racine du projet la commande suivante.

```sh
docker compose exec backend php artisan route:list --path=api
```

La [référence HTTP](../Documentation_API.md) détaille les identifiants, les réponses et les restrictions. Les [Gates Laravel](app/Providers/AppServiceProvider.php) vérifient le rôle, la propriété des fiches locales et la participation aux conversations. Les [tests de permissions](tests/Feature/WriteAuthorizationTest.php) confrontent la liste des écritures aux routes enregistrées.

Avec Docker Compose, lancer `./scripts/test` pour PHPUnit, `./scripts/test security` pour les droits ou `./scripts/test e2e` pour Playwright. Le [rapport de vérification](../TESTS.md) décrit les autres sélections et le support de présentation.
