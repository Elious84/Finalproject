<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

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
            [1, 'GreenLoop', 'SAS', 'Lyon, France', 'GreenTech', 'Seed', 'https://greenloop.example.com',
                'GreenLoop turns restaurant food waste into compost and biogas through a network of connected collection bins.',
                'In progress', 'Seed funding, logistics partners', $founders('Demo Founder', 'founder@example.com', 1)],
            [2, 'MediTrack', 'SAS', 'Paris, France', 'HealthTech', 'Series A', 'https://meditrack.example.com',
                'A platform that helps hospitals track medical equipment in real time and cut losses by 40%.',
                'Active', 'International expansion, sales team',
                $team([['Claire Martin', 'claire@meditrack.example.com', 'CEO'], ['Hugo Bernard', 'hugo@meditrack.example.com', 'CTO']], 2)],
            [3, 'EduSpark', 'SASU', 'Marseille, France', 'EdTech', 'Pre-seed', 'https://eduspark.example.com',
                'Adaptive learning app that personalises maths exercises for middle-school students using AI.',
                'Prototype', 'Beta testers, pedagogy advisors',
                $team([['Sofia Rossi', 'sofia@eduspark.example.com', 'CEO']], 3)],
            [4, 'FinFlow', 'SAS', 'Lyon, France', 'FinTech', 'Seed', 'https://finflow.example.com',
                'Cash-flow forecasting for small businesses, connected directly to their bank accounts.',
                'Active', 'Banking partnerships',
                $team([['Thomas Leroy', 'thomas@finflow.example.com', 'CEO'], ['Inès Faure', 'ines@finflow.example.com', 'COO']], 4)],
            [5, 'AgriSense', 'SAS', 'Toulouse, France', 'AgriTech', 'Series A', 'https://agrisense.example.com',
                'Soil sensors and satellite imagery to help farmers optimise irrigation and reduce water use.',
                'Active', 'Field deployments, distributors',
                $team([['Lucas Moreau', 'lucas@agrisense.example.com', 'CEO']], 5)],
            [6, 'UrbanRide', 'SAS', 'Bordeaux, France', 'Mobility', 'Seed', 'https://urbanride.example.com',
                'Shared electric cargo bikes for last-mile delivery in city centres.',
                'In progress', 'Fleet financing, city partnerships',
                $team([['Emma Girard', 'emma@urbanride.example.com', 'CEO']], 6)],
            [7, 'CyberShield', 'SAS', 'Rennes, France', 'Cybersecurity', 'Series B', 'https://cybershield.example.com',
                'Automated phishing simulation and security training for SMEs.',
                'Active', 'Channel partners, US market',
                $team([['Nathan Roux', 'nathan@cybershield.example.com', 'CEO'], ['Léa Petit', 'lea@cybershield.example.com', 'CTO']], 7)],
            [8, 'FoodieBox', 'SASU', 'Nantes, France', 'FoodTech', 'Pre-seed', 'https://foodiebox.example.com',
                'Weekly boxes of local, seasonal produce with zero-waste recipes.',
                'Prototype', 'Local producers, packaging',
                $team([['Chloé Dubois', 'chloe@foodiebox.example.com', 'CEO']], 8)],
            [9, 'SolarHive', 'SAS', 'Montpellier, France', 'Energy', 'Seed', 'https://solarhive.example.com',
                'Community solar panels that neighbours co-own and share the energy from.',
                'In progress', 'Project financing, installers',
                $team([['Antoine Lambert', 'antoine@solarhive.example.com', 'CEO']], 9)],
            [10, 'PetCare+', 'SAS', 'Lille, France', 'HealthTech', 'Pre-seed', 'https://petcare.example.com',
                'Teleconsultation with vets and smart collars that monitor pet health.',
                'Prototype', 'Veterinary network, hardware partner',
                $team([['Manon Fontaine', 'manon@petcare.example.com', 'CEO']], 10)],
        ];
        foreach ($startups as [$id, $name, $legal, $address, $sector, $maturity, $website, $desc, $status, $needs, $foundersData]) {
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
    }

    private function insertMissing(string $table, int $jebId, array $data): void
    {
        if (!DB::table($table)->where('jeb_id', $jebId)->exists()) {
            DB::table($table)->insert(['jeb_id' => $jebId] + $data);
        }
    }
}
