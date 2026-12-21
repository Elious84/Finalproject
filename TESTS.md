# Présenter les tests de JEB Incubator

[PowerPoint avec notes](presentation/JEB_Incubator_Results.pptx) · [PDF](presentation/JEB_Incubator_Results.pdf) · [Rapport hors ligne](presentation/tests.html) · [Sorties des outils](presentation/verification.txt)

## Avant l’oral

Depuis la racine du projet, lancer le serveur avec Docker Compose et Python 3.9 ou une version plus récente. Prévoir une connexion pour la première construction des images. La pile de développement et les comptes de démonstration sont indépendants.

```sh
./scripts/test demo
```

1. Attendre l’adresse dans le terminal, puis ouvrir [le tableau de bord](http://127.0.0.1:8765/). Garder le terminal ouvert. Les liens **OPEN TESTS** de la présentation mènent à cette même adresse.
2. Utiliser **Run tests** ou la touche **R** pour exécuter la série à l’écran. Le libellé **Live result** et l’heure indiquent qu’elle vient de se terminer. **View tests** donne la liste des cas. La touche **Échap** referme la liste.
3. Naviguer avec **←** et **→** ou le menu. À la fin de la dernière série, attendre la fin du test puis arrêter le serveur avec **Ctrl+C**.
4. Garder une copie de [tests.html](presentation/tests.html) ouverte dans un deuxième onglet. Ce fichier autonome affiche **Saved report** et donne accès à toutes les mesures enregistrées. Il suffit pour la projection hors ligne.

Les boutons lancent de vrais processus locaux. Le serveur accepte une exécution à la fois. Si une commande échoue, la série affiche le problème et le terminal conserve la sortie détaillée. Les nouveaux résultats restent dans l’onglet jusqu’au rechargement. Pour conserver un nouveau relevé, utiliser `./scripts/test report`.

## Déroulé conseillé

| Diapo | À montrer | Phrase possible en anglais |
| --- | --- | --- |
| 7 | [Endpoints](http://127.0.0.1:8765/#endpoints) → **Run tests**. Montrer `200`, puis `401` et `422`. | “We tested 20 HTTP cases. Here the API correctly rejects a missing token and a missing field.” |
| 8 | [Access control](http://127.0.0.1:8765/#security). Comparer le propriétaire et un tiers. | “All 25 protected write operations rejected anonymous requests. Only participants could read the conversation.” |
| 8 | [Performance](http://127.0.0.1:8765/#performance), puis [Coverage](http://127.0.0.1:8765/#coverage) et [Startup](http://127.0.0.1:8765/#startup). Garder le relevé k6 pour gagner les deux minutes du test. | “We ran 20 virtual users for two minutes. This chart shows the warm-cache response time against our 800 millisecond target.” |
| 17 | [Input domains](http://127.0.0.1:8765/#domains) → **Run tests**. Lire la ligne du mot de passe. | “We tested just below, at and above the limit. Seven characters were rejected. Eight and nine were accepted.” |
| 18 | [Properties](http://127.0.0.1:8765/#pbt) → **Run tests**, puis [Integration](http://127.0.0.1:8765/#integration). | “We generated filter combinations and compared the exact startup IDs with an independent calculation. We also tested the API with PostgreSQL.” |
| 18 | [End to end](http://127.0.0.1:8765/#e2e). Lancer la série en parlant du parcours ou ouvrir les trois détails. | “Playwright follows two users through the API, then checks the investor and founder journeys in Chromium.” |

## Rejouer les vérifications

Les chiffres ci-dessous correspondent au relevé local du **21 décembre 2026** sur Fedora 45, PHP 8.3, Laravel 12, PHPUnit 11 et PostgreSQL 16. Les sélections PHPUnit peuvent se recouper. Les **162 cas** du lancement complet les incluent déjà. Les **3 parcours Playwright** sont comptés séparément.

| Commande | Périmètre | Résultat |
| --- | --- | --- |
| `./scripts/test` | PHPUnit complet. Ajouter `--testdox` pour le détail. | 162 réussites, 1 370 assertions |
| `./scripts/test endpoints` | Contrats HTTP | 20/20 |
| `./scripts/test security` | Droits et confidentialité | 73/73 |
| `./scripts/test domains` | Six domaines d’entrée et cas complémentaires | 24/24 |
| `./scripts/test pbt` | Deux propriétés générées et une régression | 3/3, 703 assertions |
| `./scripts/test integration` | Huit classes de tests Laravel | 39/39 |
| `./scripts/test coverage` | PHPUnit complet avec PCOV | 72,15 % des lignes |
| `./scripts/test e2e` | Une session HTTP à deux comptes et deux parcours Chromium | 3/3 |
| `./scripts/test performance` | k6 sur le catalogue local | p95 de 26,05 ms |
| `./scripts/check-startup.py` | Pile locale puis redémarrage de l’API | 9,16 s puis 1,34 s |

Le [lanceur](scripts/test) crée un [projet Compose isolé](compose.test.yaml) avec un réseau interne et une base temporaire `jeb_test`. Le schéma initial et les migrations sont appliqués avant le lancement. [DatabaseTestCase](backend/tests/DatabaseTestCase.php) limite les tests de base à la connexion de test et annule les transactions. Les contrôles de démarrage utilisent une autre pile locale avec des volumes neufs et des ports temporaires. Les environnements de test sont supprimés à la fin.

`./scripts/test report` exécute les neuf séries et actualise [le fichier HTML](presentation/tests.html) et [les sorties](presentation/verification.txt) après réussite. La commande prend plusieurs minutes. Le PowerPoint, le PDF et les chiffres de ce guide restent datés du relevé ci-dessus.


## Diapos 7 et 8 · Tests HTTP et exigences non fonctionnelles

[EndpointTest](backend/tests/Feature/EndpointTest.php) répète un même contrôle sur plusieurs couples requête/réponse. Il couvre la sonde Laravel, six collections vides, les accès sans jeton, les champs obligatoires et une route inconnue. Les 20 cas incluent plusieurs variantes d’un même endpoint. Un `401`, un `403`, un `404` ou un `422` attendu valide le refus prévu.

| Qualité | Objectif | Résultat et portée |
| --- | --- | --- |
| Performance | p95 ≤ 800 ms à cache chaud | 26,05 ms sur 2 369 requêtes mesurées, 100 % valides |
| Sécurité | Chaque écriture protégée exige un jeton et les droits prévus | Les 25 écritures protégées refusent un invité. Les règles de rôle et de propriété sont vérifiées sur les contenus. |
| Confidentialité | Aucun tiers ne peut lire une conversation | Un tiers reçoit `403` à la lecture, à l’envoi et au marquage comme lu. Les messages et compteurs restent inchangés. |
| Utilisabilité | 4 nouveaux fondateurs sur 5 publient sans aide en 180 s maximum | Étude à réaliser avec cinq personnes. Le parcours automatisé vérifie le fonctionnement du formulaire. |
| Portabilité | Démarrer en une commande en 5 min maximum sur une machine neuve | 9,16 s avec volumes neufs et images déjà en cache. Un premier téléchargement sur machine neuve reste à mesurer. |
| Disponibilité | `/up` répond dans les 60 s, démarrage à froid inclus | 1,34 s après redémarrage local du backend avec PostgreSQL actif. Le démarrage à froid de Render reste à mesurer. |
| Maintenabilité | Couvrir au moins 60 % des lignes exécutables des contrôleurs et services | 1 705 lignes sur 2 363, soit 72,15 %. Contrôleurs 72,79 % et services 69,67 %. |

[k6](backend/tests/Performance/catalog.js) réchauffe le cache par un premier `GET /api/jeb/startups` hors mesure. Ensuite, 20 utilisateurs virtuels attendent une seconde entre deux requêtes pendant deux minutes. Chaque réponse doit contenir dix fiches et avoir le statut `200`. Environ 95 % des requêtes à chaud se terminent en 26,05 ms ou moins dans ces conditions.

[WriteAuthorizationTest](backend/tests/Feature/WriteAuthorizationTest.php) compare les 31 écritures prévues aux routes déclarées. Six sont publiques. Les 25 autres comprennent dix opérations de membre et quinze opérations de contenu, dont cinq imports d’images. [OwnershipTest](backend/tests/Feature/OwnershipTest.php) distingue les propriétaires locaux et les identifiants JEB. [MessagePrivacyTest](backend/tests/Feature/MessagePrivacyTest.php) vérifie les conversations, les refus et les compteurs.

## Diapo 17 · Conception à partir des domaines d’entrée

Le partitionnement en classes d’équivalence (EP) regroupe les entrées qui doivent produire le même comportement. L’analyse des valeurs limites (BVA) essaie la valeur juste avant la borne, la borne elle-même et la valeur juste après. Les colonnes se lisent dans le même ordre. Les autres champs restent valides.

| Méthode et entrée | Valeurs | Statuts attendus et observés |
| --- | --- | --- |
| EP · rôle | founder, investor, admin, vide, xyz | 201, 201, 422, 422, 422 |
| BVA · taille du mot de passe | 7, 8, 9 caractères | 422, 201, 201 |
| BVA · longueur du nom | 254, 255, 256 caractères | 201, 201, 422 |
| EP · e-mail | nouveau, sans @, déjà doté d’un mot de passe, importé sans mot de passe avec rôle compatible | 201, 422, 422, 201 |
| EP · lecture d’un fil | participant, tiers connecté, identifiant inconnu | 200, 403, 404 |
| EP · suppression de startup | administrateur, fondateur propriétaire, sans jeton | 200, 403, 401 |

Les six lignes représentent 21 cas. [RegistrationInputTest](backend/tests/Feature/RegistrationInputTest.php) ajoute le nom vide, la confirmation de mot de passe différente et la tentative d’inscription avec l’adresse d’un administrateur importé. Chacun reçoit `422`. Les **24 cas** passent.

## Diapo 18 · Propriétés, intégration et bout en bout

- [Clés de cache](backend/tests/Unit/CacheKeyPropertyTest.php) — 200 jeux de paramètres, graine 1701. Permuter les clés conserve le résultat. Augmenter une limite positive le modifie. Le test de régression distingue une limite nulle de l’absence du paramètre. Les [filtres vides](backend/tests/Unit/CacheFilterTest.php) sont aussi vérifiés dans la suite complète.
- [Catalogue](backend/tests/Feature/CatalogTest.php) — 60 startups et 100 sélections générées avec la graine 1801. La liste exacte des identifiants attendus est calculée en mémoire. Les secteurs sont combinés par OU et les catégories par ET. La suite complète contrôle aussi les 600 secondes de cache et l’invalidation après création, modification ou suppression.
- [Intégration](backend/tests/Feature) — comptes, connexion, vérification, réinitialisation du mot de passe, contact, courriels, listes et détails publics, cache et images. Les tests utilisent PostgreSQL pour les données métier et simulent les réponses externes de JEB et Supabase. Les messages restent en local.
- [Playwright](backend/tests/E2E/journey.spec.js) — le scénario HTTP inscrit deux utilisateurs, suit les liens de Mailpit, publie, filtre, échange des messages, contrôle les non-lus et vérifie la révocation du jeton. Dans Chromium, un investisseur filtre le catalogue et se voit refuser `/admin`. Un fondateur se connecte, crée sa fiche, la modifie puis vérifie le catalogue. Le [scénario manuel](Key_User_Journeys.md) complète la démonstration avec le badge visuel et les écrans d’administration.
