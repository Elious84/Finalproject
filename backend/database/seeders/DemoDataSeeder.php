<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Données de démonstration (startups, investisseurs, partenaires, news, événements).
 *
 * Idempotent : une ligne n'est insérée que si son jeb_id n'existe pas encore,
 * donc le seeder peut tourner à chaque démarrage sans écraser les modifications.
 *
 *   php artisan db:seed --class=DemoDataSeeder --force
 */
class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // Noms des comptes de démo = personas de la présentation (seulement s'ils ont encore le nom par défaut)
        foreach (['founder' => ['Lina', 'Martin'], 'investor' => ['Marc', 'Laurent'], 'admin' => ['Sofia', 'Bernard']] as $who => [$first, $last]) {
            DB::table('jeb_users')->where('email', "$who@example.com")->where('name', 'Demo')
                ->update(['firstname' => $first, 'name' => $last]);
        }

        $founder = DB::table('jeb_users')->where('email', 'founder@example.com')->first();
        $founders = fn (string $name, string $email, int $startupId) => json_encode([[
            'id' => $founder->id ?? 0,
            'name' => $founder ? trim(($founder->firstname ?? '') . ' ' . $founder->name) : $name,
            'email' => $founder->email ?? $email,
            'role' => 'CEO',
            'startup_id' => $startupId,
        ]]);
        $team = fn (array $people, int $startupId) => json_encode(array_map(fn ($p) => [
            'id' => 0, 'name' => $p[0], 'email' => $p[1], 'role' => $p[2], 'startup_id' => $startupId,
        ], $people));

        $startups = [
            [1, 'GreenLoop', 'SAS', 'Lyon, France', 'Sustainability', 'MVP', 'https://greenloop.example.com',
                'GreenLoop turns restaurant food waste into compost and biogas through a network of connected collection bins.',
                'In progress', 'Seed funding, logistics partners',
                $team([['Julien Perrin', 'julien@greenloop.example.com', 'CEO']], 1)],
            [2, 'MediTrack', 'SAS', 'Paris, France', 'HealthTech', 'Product-Market Fit', 'https://meditrack.example.com',
                'A platform that helps hospitals track medical equipment in real time and cut losses by 40%.',
                'Active', 'International expansion, sales team',
                $team([['Claire Martin', 'claire@meditrack.example.com', 'CEO'], ['Hugo Bernard', 'hugo@meditrack.example.com', 'CTO']], 2)],
            [3, 'EduSpark', 'SASU', 'Marseille, France', 'EdTech', 'Prototype', 'https://eduspark.example.com',
                'Adaptive learning app that personalises maths exercises for middle-school students using AI.',
                'Prototype', 'Beta testers, pedagogy advisors',
                $team([['Sofia Rossi', 'sofia@eduspark.example.com', 'CEO']], 3)],
            [4, 'FinFlow', 'SAS', 'Lyon, France', 'FinTech', 'MVP', 'https://finflow.example.com',
                'Cash-flow forecasting for small businesses, connected directly to their bank accounts.',
                'Active', 'Banking partnerships',
                $team([['Thomas Leroy', 'thomas@finflow.example.com', 'CEO'], ['Inès Faure', 'ines@finflow.example.com', 'COO']], 4)],
            [5, 'AgriSense', 'SAS', 'Toulouse, France', 'IoT', 'Scale-up', 'https://agrisense.example.com',
                'Soil sensors and satellite imagery to help farmers optimise irrigation and reduce water use.',
                'Active', 'Field deployments, distributors',
                $team([['Lucas Moreau', 'lucas@agrisense.example.com', 'CEO']], 5)],
            [6, 'UrbanRide', 'SAS', 'Bordeaux, France', 'Logistics', 'MVP', 'https://urbanride.example.com',
                'Shared electric cargo bikes for last-mile delivery in city centres.',
                'In progress', 'Fleet financing, city partnerships',
                $team([['Emma Girard', 'emma@urbanride.example.com', 'CEO']], 6)],
            [7, 'CyberShield', 'SAS', 'Rennes, France', 'SaaS', 'Growth', 'https://cybershield.example.com',
                'Automated phishing simulation and security training for SMEs.',
                'Active', 'Channel partners, US market',
                $team([['Nathan Roux', 'nathan@cybershield.example.com', 'CEO'], ['Léa Petit', 'lea@cybershield.example.com', 'CTO']], 7)],
            [8, 'FoodieBox', 'SASU', 'Nantes, France', 'Sustainability', 'Idea', 'https://foodiebox.example.com',
                'Weekly boxes of local, seasonal produce with zero-waste recipes.',
                'Prototype', 'Local producers, packaging',
                $team([['Chloé Dubois', 'chloe@foodiebox.example.com', 'CEO']], 8)],
            [9, 'SolarHive', 'SAS', 'Montpellier, France', 'DeepTech', 'Prototype', 'https://solarhive.example.com',
                'Community solar panels that neighbours co-own and share the energy from.',
                'In progress', 'Project financing, installers',
                $team([['Antoine Lambert', 'antoine@solarhive.example.com', 'CEO']], 9)],
            [10, 'PetCare+', 'SAS', 'Lille, France', 'HealthTech', 'Prototype', 'https://petcare.example.com',
                'Teleconsultation with vets and smart collars that monitor pet health.',
                'Prototype', 'Veterinary network, hardware partner',
                $founders('Lina Martin', 'founder@example.com', 10)],
        ];
        foreach ($startups as [$id, $name, $legal, $address, $sector, $maturity, $website, $desc, $status, $needs, $foundersData]) {
            // Ancienne version du seeder : valeurs hors des listes de l'app -> on les aligne (sans toucher aux modifs faites dans l'admin)
            DB::table('jeb_startups')->where('jeb_id', $id)
                ->whereIn('maturity', ['Seed', 'Series A', 'Series B', 'Pre-seed'])
                ->update(['sector' => $sector, 'maturity' => $maturity, 'founders_data' => $foundersData]);
            $this->insertMissing('jeb_startups', $id, [
                'name' => $name, 'legal_status' => $legal, 'address' => $address,
                'email' => 'contact@' . strtolower(preg_replace('/[^a-z]/i', '', $name)) . '.example.com',
                'phone' => '+33 4 00 00 00 ' . str_pad($id, 2, '0', STR_PAD_LEFT),
                'sector' => $sector, 'maturity' => $maturity, 'website' => $website, 'description' => $desc,
                'social_media_url' => 'https://www.linkedin.com/company/' . strtolower($name),
                'project_status' => $status, 'needs' => $needs, 'founders_data' => $foundersData,
                'has_image' => false, 'created_at_jeb' => $now->copy()->subMonths(12 - $id)->toDateString(),
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        $investors = [
            ['Alpine Ventures', 'Venture Capital', 'GreenTech, Energy'],
            ['Rhône Angels', 'Business Angels', 'All sectors'],
            ['Atlas Capital', 'Venture Capital', 'FinTech, Cybersecurity'],
            ['Horizon Seed Fund', 'Seed Fund', 'EdTech, HealthTech'],
            ['BlueOak Partners', 'Private Equity', 'Mobility, Energy'],
            ['Impact Lyon', 'Impact Fund', 'GreenTech, AgriTech'],
            ['NextGen Capital', 'Venture Capital', 'HealthTech, FoodTech'],
            ['Région Innovation', 'Public Fund', 'All sectors'],
        ];
        foreach ($investors as $i => [$name, $type, $focus]) {
            $id = $i + 1;
            $this->insertMissing('jeb_investors', $id, [
                'name' => $name, 'legal_status' => 'SAS', 'address' => 'Lyon, France',
                'email' => 'contact@' . strtolower(preg_replace('/[^a-z]/i', '', $name)) . '.example.com',
                'phone' => '+33 4 11 00 00 ' . str_pad($id, 2, '0', STR_PAD_LEFT),
                'description' => "$name backs early-stage startups in $focus.",
                'investor_type' => $type, 'investment_focus' => $focus,
                'has_image' => true, 'image_path' => "jeb_images/investors/$id.png",
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        $partners = [
            ['Epitech Lyon', 'Education'], ['CCI Lyon Métropole', 'Institutional'],
            ['BPI France', 'Financial'], ['OVHcloud', 'Technology'], ['Station F', 'Incubator network'],
        ];
        foreach ($partners as $i => [$name, $type]) {
            $id = $i + 1;
            $this->insertMissing('jeb_partners', $id, [
                'name' => $name, 'legal_status' => 'Partner', 'address' => 'France',
                'description' => "$name supports JEB Incubator startups ($type partnership).",
                'partnership_type' => $type, 'has_image' => false,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        $news = [
            ['GreenLoop raises €1.2M to expand its compost network', 'Funding', 1],
            ['MediTrack signs with 5 new university hospitals', 'Partnership', 2],
            ['EduSpark launches its beta in 20 schools', 'Product', 3],
            ['FinFlow wins the Lyon FinTech Award', 'Award', 4],
            ['AgriSense deploys 1,000 sensors in Occitanie', 'Product', 5],
            ['UrbanRide partners with the city of Bordeaux', 'Partnership', 6],
            ['CyberShield opens an office in Montreal', 'Expansion', 7],
            ['FoodieBox reaches 2,000 weekly subscribers', 'Milestone', 8],
            ['SolarHive inaugurates its first community power plant', 'Milestone', 9],
            ['New JEB Incubator cohort: 12 startups selected', 'Incubator', null],
        ];
        foreach ($news as $i => [$title, $category, $startupId]) {
            $id = $i + 1;
            $this->insertMissing('jeb_news', $id, [
                'title' => $title,
                'summary' => $title . '.',
                'content' => "$title.\n\nThis milestone marks an important step for the team, supported by JEB Incubator's network of mentors, partners and investors. The startup plans to use this momentum to grow its team and reach new customers over the coming months.",
                'news_date' => $now->copy()->subDays($i * 6)->toDateString(),
                'location' => 'Lyon, France', 'category' => $category, 'startup_id' => $startupId,
                'author' => 'JEB Incubator',
                'has_image' => true, 'image_path' => "jeb_images/newss/$id.png",
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        $events = [
            ['Demo Day — Winter Cohort', 'Pitch', 'Investors, startups', 14],
            ['Fundraising Masterclass', 'Workshop', 'Founders', 7],
            ['GreenTech Meetup', 'Networking', 'All', 21],
            ['Investor Office Hours', 'Mentoring', 'Founders', 3],
            ['Hackathon: AI for Good', 'Hackathon', 'Developers, students', 30],
            ['Legal Basics for Startups', 'Workshop', 'Founders', 10],
            ['JEB Afterwork', 'Networking', 'All', -5],
            ['Pitch Training Session', 'Workshop', 'Founders', -12],
            ['Partners Breakfast', 'Networking', 'Partners', 40],
        ];
        foreach ($events as $i => [$name, $type, $audience, $inDays]) {
            $id = $i + 1;
            $date = $now->copy()->addDays($inDays)->setTime(18, 0);
            $this->insertMissing('jeb_events', $id, [
                'name' => $name,
                'description' => "$name at JEB Incubator. Join us to meet the community, share experiences and grow your network.",
                'event_date' => $date, 'dates' => $date->toDateString(),
                'location' => 'JEB Incubator, Lyon', 'event_type' => $type, 'target_audience' => $audience,
                'organizer' => 'JEB Incubator', 'registration_required' => $type !== 'Networking',
                'contact_email' => 'events@jeb-incubator.example.com',
                'has_image' => true, 'image_path' => "jeb_images/events/$id.png",
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }
        $this->moreData($now);
    }

    /**
     * Données supplémentaires pour un site « plein » : plus de startups, fondateurs, investisseurs,
     * partenaires, news, événements et des conversations. Tout est fictif (*.example.com).
     * Les comptes fictifs ont un mot de passe aléatoire : personne ne peut s'y connecter.
     */
    private function moreData(Carbon $now): void
    {
        // --- Comptes fictifs (fondateurs et investisseurs) ---
        $people = [
            // [jeb_id, firstname, name, role, location, bio]
            [101, 'Julien', 'Perrin', 'founder', 'Lyon, France', 'CEO of GreenLoop. Former logistics engineer.'],
            [102, 'Claire', 'Martin', 'founder', 'Paris, France', 'CEO of MediTrack. 10 years in hospital IT.'],
            [103, 'Thomas', 'Leroy', 'founder', 'Lyon, France', 'CEO of FinFlow. Ex-banker turned builder.'],
            [104, 'Emma', 'Girard', 'founder', 'Bordeaux, France', 'CEO of UrbanRide. Cycling and city logistics.'],
            [105, 'Nathan', 'Roux', 'founder', 'Rennes, France', 'CEO of CyberShield. Security researcher.'],
            [106, 'Yasmine', 'Haddad', 'founder', 'Lyon, France', 'CEO of WasteLess. Circular economy.'],
            [107, 'Karim', 'Benali', 'founder', 'Grenoble, France', 'CEO of QuantumLeaf. PhD in physics.'],
            [108, 'Camille', 'Noël', 'founder', 'Annecy, France', 'CEO of TrailMate. Outdoor lover.'],
            [109, 'Mei', 'Chen', 'founder', 'Lyon, France', 'CEO of LinguaBridge. Speaks five languages.'],
            [110, 'Paul', 'Garnier', 'founder', 'Lille, France', 'CEO of BuildBot. Construction robotics.'],
            [111, 'Alice', 'Fournier', 'investor', 'Lyon, France', 'Partner at Alpine Ventures. GreenTech and energy.'],
            [112, 'David', 'Mercier', 'investor', 'Paris, France', 'Business angel. 20+ investments in SaaS.'],
            [113, 'Sarah', 'Cohen', 'investor', 'Lyon, France', 'Investment manager at Horizon Seed Fund.'],
            [114, 'Louis', 'Chevalier', 'investor', 'Geneva, Switzerland', 'Partner at Atlas Capital. FinTech focus.'],
            [115, 'Nora', 'Vidal', 'investor', 'Marseille, France', 'Impact investor. Health and education.'],
        ];
        $uid = [];
        foreach ($people as [$jebId, $first, $last, $role, $loc, $bio]) {
            $email = strtolower(Str::ascii($first . '.' . $last)) . '@example.com';
            $existing = DB::table('jeb_users')->where('email', $email)->first();
            if (!$existing && !DB::table('jeb_users')->where('jeb_id', $jebId)->exists()) {
                $uid[$jebId] = DB::table('jeb_users')->insertGetId([
                    'jeb_id' => $jebId, 'firstname' => $first, 'name' => $last, 'email' => $email,
                    'password' => Hash::make(Str::random(48)), 'role' => $role,
                    'founder_id' => $role === 'founder' ? $jebId : null,
                    'investor_id' => $role === 'investor' ? $jebId : null,
                    'bio' => $bio, 'location' => $loc, 'has_image' => false,
                    'email_verified_at' => $now, 'created_at' => $now->copy()->subDays(200 - $jebId), 'updated_at' => $now,
                ]);
            } else {
                $uid[$jebId] = $existing->id ?? DB::table('jeb_users')->where('jeb_id', $jebId)->value('id');
            }
        }
        $person = fn (int $jebId, string $role, int $startupId) => [
            'id' => $uid[$jebId], 'name' => collect($people)->firstWhere(0, $jebId)[1] . ' ' . collect($people)->firstWhere(0, $jebId)[2],
            'email' => DB::table('jeb_users')->where('id', $uid[$jebId])->value('email'), 'role' => $role, 'startup_id' => $startupId,
        ];
        $other = fn (string $name, string $role, int $startupId) => [
            'id' => 0, 'name' => $name, 'email' => strtolower(Str::ascii(str_replace(' ', '.', $name))) . '@example.com',
            'role' => $role, 'startup_id' => $startupId,
        ];

        // Fondateurs existants -> comptes réels (bouton « Contacter »), seulement si la startup a encore l'équipe d'origine
        foreach ([1 => [101], 2 => [102], 4 => [103], 6 => [104], 7 => [105]] as $sid => $fids) {
            $row = DB::table('jeb_startups')->where('jeb_id', $sid)->first();
            $data = $row ? (json_decode((string) $row->founders_data, true) ?: []) : [];
            if ($row && isset($data[0]) && (int) ($data[0]['id'] ?? 0) === 0) {
                $data[0] = $person($fids[0], 'CEO', $sid);
                DB::table('jeb_startups')->where('jeb_id', $sid)->update(['founders_data' => json_encode($data)]);
            }
        }

        // --- Startups supplémentaires ---
        $startups = [
            [11, 'WasteLess', 'Lyon, France', 'Sustainability', 'MVP', 'Marketplace that sells surplus food from supermarkets at half price before it expires.', 'Active', 'Retail partners, Series A', [$person(106, 'CEO', 11), $other('Hugo Lefèvre', 'CTO', 11)]],
            [12, 'QuantumLeaf', 'Grenoble, France', 'DeepTech', 'Prototype', 'Quantum-inspired algorithms that optimise energy grids in real time.', 'Prototype', 'Research partners, grant funding', [$person(107, 'CEO', 12)]],
            [13, 'TrailMate', 'Annecy, France', 'AI', 'Idea', 'AI hiking assistant that plans safe routes based on weather, level and snow.', 'Prototype', 'Mountain guides, beta testers', [$person(108, 'CEO', 13)]],
            [14, 'LinguaBridge', 'Lyon, France', 'EdTech', 'Product-Market Fit', 'Live conversation practice with native speakers, matched by AI for 15-minute sessions.', 'Active', 'Marketing, B2B schools', [$person(109, 'CEO', 14), $other('Lucie Bonnet', 'COO', 14)]],
            [15, 'BuildBot', 'Lille, France', 'DeepTech', 'MVP', 'Autonomous robots that draw building plans directly on construction sites.', 'In progress', 'Hardware engineers, pilot sites', [$person(110, 'CEO', 15)]],
            [16, 'CareCircle', 'Nantes, France', 'HealthTech', 'MVP', 'App that coordinates families, nurses and doctors around elderly people living at home.', 'Active', 'Health insurers, nursing networks', [$other('Julie Marchand', 'CEO', 16)]],
            [17, 'ChainTrace', 'Paris, France', 'Blockchain', 'Prototype', 'Blockchain traceability for luxury goods to fight counterfeiting.', 'Prototype', 'Luxury brands, legal advice', [$other('Maxime Durand', 'CEO', 17), $other('Ana Costa', 'CTO', 17)]],
            [18, 'SmartShelf', 'Lyon, France', 'IoT', 'Scale-up', 'Connected shelves that detect empty stock and reorder automatically.', 'Active', 'European retailers, manufacturing', [$other('Romain Gauthier', 'CEO', 18)]],
            [19, 'PayKid', 'Bordeaux, France', 'FinTech', 'Idea', 'Pocket-money app that teaches teenagers how to save and budget.', 'Prototype', 'Banking licence partner, UX designers', [$other('Inès Morel', 'CEO', 19)]],
            [20, 'HireLoop', 'Paris, France', 'SaaS', 'Growth', 'Recruitment software that ranks candidates on real skills tests, not CVs.', 'Active', 'Sales team, US expansion', [$other('Victor Henry', 'CEO', 20), $other('Zoé Lambert', 'CPO', 20)]],
            [21, 'AquaPure', 'Montpellier, France', 'Sustainability', 'Prototype', 'Low-cost solar water purifiers for rural areas.', 'In progress', 'NGO partners, manufacturing', [$other('Samir Khelifi', 'CEO', 21)]],
            [22, 'MindEase', 'Lyon, France', 'HealthTech', 'Product-Market Fit', 'Mental-health platform for students with short sessions with psychologists.', 'Active', 'Universities, insurers', [$other('Laura Petit', 'CEO', 22)]],
            [23, 'FleetAI', 'Toulouse, France', 'Logistics', 'Scale-up', 'AI that plans delivery routes for truck fleets and cuts fuel use by 18%.', 'Active', 'Transport companies, data scientists', [$other('Olivier Blanc', 'CEO', 23)]],
            [24, 'Artisane', 'Strasbourg, France', 'SaaS', 'MVP', 'Online shop builder made for craftspeople, with stock and booking in one place.', 'Active', 'Chambers of trade, marketing', [$other('Élise Weber', 'CEO', 24)]],
        ];
        foreach ($startups as [$id, $name, $address, $sector, $maturity, $desc, $status, $needs, $team]) {
            $slug = strtolower(preg_replace('/[^a-z]/i', '', $name));
            $this->insertMissing('jeb_startups', $id, [
                'name' => $name, 'legal_status' => $id % 3 ? 'SAS' : 'SASU', 'address' => $address,
                'email' => "contact@$slug.example.com", 'phone' => '+33 4 00 00 00 ' . $id,
                'sector' => $sector, 'maturity' => $maturity, 'website' => "https://$slug.example.com", 'description' => $desc,
                'social_media_url' => "https://www.linkedin.com/company/$slug",
                'project_status' => $status, 'needs' => $needs, 'founders_data' => json_encode($team),
                'has_image' => false, 'created_at_jeb' => $now->copy()->subDays($id * 9)->toDateString(),
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // --- Investisseurs supplémentaires (images 9 à 20 déjà présentes) ---
        $investors = [
            ['Savoie Tech Angels', 'Business Angels', 'DeepTech, AI', 'Annecy, France'],
            ['Seine Capital', 'Venture Capital', 'SaaS, FinTech', 'Paris, France'],
            ['Méditerranée Impact', 'Impact Fund', 'Sustainability, HealthTech', 'Marseille, France'],
            ['Northstar VC', 'Venture Capital', 'AI, Logistics', 'Lille, France'],
            ['Family Office Durand', 'Family Office', 'All sectors', 'Lyon, France'],
            ['EduFuture Fund', 'Seed Fund', 'EdTech', 'Bordeaux, France'],
            ['Helvetia Growth', 'Private Equity', 'Scale-up, IoT', 'Geneva, Switzerland'],
            ['Women Founders Fund', 'Seed Fund', 'All sectors', 'Paris, France'],
            ['CleanTech Partners', 'Venture Capital', 'Sustainability, DeepTech', 'Grenoble, France'],
            ['Crowd Lyon', 'Crowdfunding', 'All sectors', 'Lyon, France'],
            ['MedInvest', 'Venture Capital', 'HealthTech', 'Paris, France'],
            ['Blockchain Ventures', 'Venture Capital', 'Blockchain, FinTech', 'Paris, France'],
        ];
        foreach ($investors as $i => [$name, $type, $focus, $address]) {
            $id = $i + 9;
            $this->insertMissing('jeb_investors', $id, [
                'name' => $name, 'legal_status' => 'SAS', 'address' => $address,
                'email' => 'contact@' . strtolower(preg_replace('/[^a-z]/i', '', Str::ascii($name))) . '.example.com',
                'phone' => '+33 4 11 00 00 ' . $id,
                'description' => "$name invests in early-stage startups in $focus.",
                'investor_type' => $type, 'investment_focus' => $focus,
                'has_image' => true, 'image_path' => "jeb_images/investors/$id.png",
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // --- Partenaires supplémentaires ---
        $partners = [
            ['Université Lyon 1', 'Education'], ['Région Auvergne-Rhône-Alpes', 'Institutional'],
            ['Crédit Mutuel Innovation', 'Financial'], ['AWS Activate', 'Technology'], ['French Tech Lyon', 'Incubator network'],
        ];
        foreach ($partners as $i => [$name, $type]) {
            $id = $i + 6;
            $this->insertMissing('jeb_partners', $id, [
                'name' => $name, 'legal_status' => 'Partner', 'address' => 'France',
                'description' => "$name supports JEB Incubator startups ($type partnership).",
                'partnership_type' => $type, 'has_image' => false,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // --- News supplémentaires (15 images, réutilisées) ---
        $news = [
            ['WasteLess saves 50 tonnes of food in its first year', 'Milestone', 11],
            ['QuantumLeaf wins a European research grant', 'Funding', 12],
            ['LinguaBridge passes 10,000 learners', 'Milestone', 14],
            ['BuildBot tests its first robot on a real construction site', 'Product', 15],
            ['CareCircle partners with a national nursing network', 'Partnership', 16],
            ['SmartShelf raises €3M to enter Germany', 'Funding', 18],
            ['HireLoop named one of the 20 SaaS startups to watch', 'Award', 20],
            ['MindEase now available in 8 universities', 'Expansion', 22],
            ['FleetAI cuts fuel use by 18% for its first clients', 'Product', 23],
            ['PetCare+ launches its smart collar prototype', 'Product', 10],
            ['MediTrack opens an office in Brussels', 'Expansion', 2],
            ['Demo Day: 9 startups pitch to 60 investors', 'Incubator', null],
            ['JEB Incubator opens applications for the spring cohort', 'Incubator', null],
            ['GreenLoop and UrbanRide join forces for zero-carbon collection', 'Partnership', 1],
            ['CyberShield wins the Rennes Cyber Award', 'Award', 7],
        ];
        foreach ($news as $i => [$title, $category, $startupId]) {
            $id = $i + 11;
            $img = ($id - 1) % 15 + 1;
            $this->insertMissing('jeb_news', $id, [
                'title' => $title, 'summary' => $title . '.',
                'content' => "$title.\n\nThe team explains that this step was made possible thanks to the support of JEB Incubator's mentors and partners. Over the next months, they plan to hire, improve the product with user feedback and meet new investors.\n\nStay tuned for the next updates on the platform.",
                'news_date' => $now->copy()->subDays(2 + $i * 4)->toDateString(),
                'location' => 'Lyon, France', 'category' => $category, 'startup_id' => $startupId,
                'author' => 'JEB Incubator',
                'has_image' => true, 'image_path' => "jeb_images/newss/$img.png",
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // --- Événements supplémentaires (images 1-9 et 11) ---
        $events = [
            ['Breakfast with Business Angels', 'Networking', 'Founders, investors', 2],
            ['UX Design Sprint', 'Workshop', 'Founders, designers', 5],
            ['Women in Tech Panel', 'Conference', 'All', 9],
            ['Cloud Credits & Infrastructure 101', 'Workshop', 'Developers', 12],
            ['Mentoring Speed-Dating', 'Mentoring', 'Founders', 16],
            ['Spring Cohort Info Session', 'Info session', 'Students, future founders', 19],
            ['Sales for Tech Founders', 'Workshop', 'Founders', 24],
            ['Startup Job Fair', 'Networking', 'Students, startups', 27],
            ['Investor Panel: Raising in 2027', 'Conference', 'Founders, investors', 34],
            ['End-of-Year Party', 'Networking', 'All', -2],
            ['Product-Market Fit Bootcamp', 'Workshop', 'Founders', -8],
        ];
        $imgs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11];
        foreach ($events as $i => [$name, $type, $audience, $inDays]) {
            $id = $i + 10;
            $date = $now->copy()->addDays($inDays)->setTime([9, 14, 18][$i % 3], 0);
            $this->insertMissing('jeb_events', $id, [
                'name' => $name,
                'description' => "$name at JEB Incubator. Practical advice, real examples and time to meet the community.",
                'event_date' => $date, 'dates' => $date->toDateString(),
                'location' => $i % 4 === 3 ? 'Online' : 'JEB Incubator, Lyon', 'event_type' => $type, 'target_audience' => $audience,
                'organizer' => 'JEB Incubator', 'registration_required' => $type !== 'Networking',
                'contact_email' => 'events@jeb-incubator.example.com',
                'has_image' => true, 'image_path' => 'jeb_images/events/' . $imgs[$i % count($imgs)] . '.png',
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // --- Conversations (jamais entre Marc et Lina : c'est le scénario de la démo en direct) ---
        $lina = DB::table('jeb_users')->where('email', 'founder@example.com')->value('id');
        $marc = DB::table('jeb_users')->where('email', 'investor@example.com')->value('id');
        $threads = [
            [$lina, $uid[111], 3, [
                [1, 'Hello Lina, I saw PetCare+ in the catalog. Are you raising a seed round this year?'],
                [0, 'Hi Alice! Yes, we plan to raise in spring. I can send you our deck.'],
                [1, 'Great, please do. Our focus is HealthTech this year.'],
            ]],
            [$lina, $uid[113], 6, [
                [1, 'Hi Lina, Horizon Seed Fund is hosting office hours next week. Would you like a slot?'],
                [0, 'Yes please! Tuesday afternoon would be perfect.'],
            ]],
            [$marc, $uid[102], 2, [
                [0, 'Hello Claire, congratulations on the hospital contracts. Can we talk about your next round?'],
                [1, 'Thank you Marc! Sure, I am free on Thursday morning.'],
                [0, 'Perfect, Thursday 10am then.'],
            ]],
            [$marc, $uid[107], 9, [
                [1, 'Hi Marc, QuantumLeaf just won a research grant. Would you like to see a demo?'],
                [0, 'Hi Karim, yes, very interested. Send me a few dates.'],
            ]],
            [$marc, $uid[109], 14, [
                [0, 'Hi Mei, LinguaBridge looks great. What is your monthly growth?'],
                [1, 'Hi Marc! We grow about 15% per month. Happy to share the numbers.'],
            ]],
        ];
        foreach ($threads as [$me, $them, $daysAgo, $msgs]) {
            if (!$me || !$them) {
                continue;
            }
            $exists = DB::table('jeb_messages')
                ->where(fn ($q) => $q->where('user1_id', $me)->where('user2_id', $them))
                ->orWhere(fn ($q) => $q->where('user1_id', $them)->where('user2_id', $me))->exists();
            if ($exists) {
                continue;
            }
            $start = $now->copy()->subDays($daysAgo)->setTime(10, 0);
            $last = end($msgs);
            $dmId = DB::table('jeb_messages')->insertGetId([
                'user1_id' => $me, 'user2_id' => $them, 'last_message' => $last[1],
                'last_message_time' => $start->copy()->addMinutes(count($msgs) * 25),
                'user1_unread_count' => $last[0] === 1 ? 1 : 0, 'user2_unread_count' => 0,
            ]);
            foreach ($msgs as $k => [$fromThem, $text]) {
                DB::table('jeb_message_contents')->insert([
                    'direct_message_id' => $dmId,
                    'sender_id' => $fromThem ? $them : $me, 'receiver_id' => $fromThem ? $me : $them,
                    'content' => $text, 'created_at' => $start->copy()->addMinutes(($k + 1) * 25),
                ]);
            }
        }
    }

    private function insertMissing(string $table, int $jebId, array $data): void
    {
        if (!DB::table($table)->where('jeb_id', $jebId)->exists()) {
            DB::table($table)->insert(['jeb_id' => $jebId] + $data);
        }
    }
}
