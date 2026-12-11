<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\JebCacheService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class JebDataController extends Controller
{

    /**
     * Get all startups with pagination and caching
     */
    public function getStartups(Request $request)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);
            $sector = $request->get('sector');
            $maturity = $request->get('maturity');
            $location = $request->get('location');
            $search = $request->get('search');

            // Create cache parameters
            $cacheParams = [
                'skip' => $skip,
                'limit' => $limit,
                'sector' => $sector,
                'maturity' => $maturity,
                'location' => $location,
                'search' => $search
            ];

            // Use cache to store the result
            $startups = JebCacheService::remember('startups', $cacheParams, function () use ($skip, $limit, $sector, $maturity, $location, $search) {
                $query = DB::table('jeb_startups')
                    ->select([
                        'id',
                        'jeb_id',
                        'name',
                        'legal_status',
                        'address',
                        'email',
                        'phone',
                        'sector',
                        'maturity',
                        'website',
                        'description',
                        'social_media_url',
                        'project_status',
                        'needs',
                        'founders_data',
                        'has_image',
                        'image_path',
                        'image_url',
                        'created_at',
                        'updated_at'
                    ]);

                // Apply filters
                if ($sector) {
                    $sectors = explode(',', $sector);
                    $query->whereIn('sector', $sectors);
                }

                if ($maturity) {
                    $maturities = explode(',', $maturity);
                    $query->whereIn('maturity', $maturities);
                }

                if ($location) {
                    $locations = explode(',', $location);
                    $query->whereIn('address', $locations);
                }

                if ($search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('name', 'LIKE', "%{$search}%")
                          ->orWhere('description', 'LIKE', "%{$search}%")
                          ->orWhere('sector', 'LIKE', "%{$search}%");
                    });
                }

                $results = $query->offset($skip)
                    ->limit($limit)
                    ->orderBy('name')
                    ->get();

                // Décoder les founders_data JSON pour chaque startup
                return $results->map(function ($startup) {
                    $startup->founders = json_decode($startup->founders_data ?? '[]', true);
                    unset($startup->founders_data); // Supprimer le champ raw
                    return $startup;
                });
            });

            Log::info('Startups retrieved with caching', [
                'count' => $startups->count(),
                'cache_params' => $cacheParams
            ]);

            return response()->json(['data' => $startups]);

        } catch (\Exception $e) {
            Log::error('Error retrieving startups', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get startups by user ID (for user management)
     * Le userId correspond à l'ID dans jeb_users, pas au founder_id
     */
    public function getStartupsByFounder(Request $request, int $userId)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);
            $search = $request->get('search', '');

            $query = DB::table('jeb_startups')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'legal_status',
                    'address',
                    'email',
                    'phone',
                    'sector',
                    'maturity',
                    'website',
                    'description',
                    'social_media_url',
                    'project_status',
                    'needs',
                    'founders_data',
                    'has_image',
                    'image_path',
                    'image_url',
                    'created_at',
                    'updated_at'
                ])
                ->where('founders_data', 'LIKE', '%"id": ' . $userId . '%');

            // Add search functionality
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', '%' . $search . '%')
                      ->orWhere('sector', 'like', '%' . $search . '%')
                      ->orWhere('description', 'like', '%' . $search . '%');
                });
            }

            $startups = $query
                ->offset($skip)
                ->limit($limit)
                ->orderBy('name')
                ->get();

            // Décoder les founders_data JSON pour chaque startup
            $startups = $startups->map(function ($startup) {
                $startup->founders = json_decode($startup->founders_data ?? '[]', true);
                unset($startup->founders_data);
                return $startup;
            });

            return response()->json($startups);

        } catch (\Exception $e) {
            Log::error('Error retrieving startups by user', [
                'user_id' => $userId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Create a new startup
     */
    public function createStartup(Request $request)
    {
        try {
            // Validation des données d'entrée - support both old and new format
            $validatedData = $request->validate([
                'name' => 'required|string|max:255',
                'legal_status' => 'nullable|string|max:50',
                'legalStatus' => 'nullable|string|max:50', // camelCase version
                'address' => 'nullable|string',
                'email' => 'required|email|max:255',
                'phone' => 'nullable|string|max:50',
                'sector' => 'required|string|max:100',
                'maturity' => 'required|string|max:100',
                'website' => 'nullable|url',
                'website_url' => 'nullable|url', // Support both field names
                'description' => 'nullable|string',
                'social_media_url' => 'nullable|url',
                'socialMedia' => 'nullable|url', // camelCase version
                'project_status' => 'nullable|string|max:100',
                'projectStatus' => 'nullable|string|max:100', // camelCase version
                'needs' => 'nullable|string|max:255',
                // New format - founders array
                'founders' => 'nullable|array',
                'founders.*.userId' => 'required_with:founders|integer',
                'founders.*.name' => 'required_with:founders|string',
                'founders.*.email' => 'required_with:founders|email',
                'founders.*.role' => 'nullable|string',
                // Old format - single user_id (backward compatibility)
                'user_id' => 'nullable|integer|exists:jeb_users,id'
            ]);

            // Générer le prochain jeb_id
            $maxJebId = DB::table('jeb_startups')->max('jeb_id');
            $nextJebId = $maxJebId ? $maxJebId + 1 : 1;

            // Préparer les données des fondateurs
            $foundersData = [];
            
            // Handle new format (founders array)
            if (isset($validatedData['founders']) && is_array($validatedData['founders'])) {
                foreach ($validatedData['founders'] as $founder) {
                    // Vérifier que l'utilisateur existe
                    $user = DB::table('jeb_users')->where('id', $founder['userId'])->first();
                    if ($user) {
                        $foundersData[] = [
                            'id' => $user->id,
                            'name' => $founder['name'],
                            'email' => $founder['email'],
                            'role' => $founder['role'] ?? 'Founder',
                            'startup_id' => $nextJebId
                        ];
                    }
                }
            }
            // Handle old format (single user_id) - backward compatibility
            elseif (isset($validatedData['user_id'])) {
                $user = DB::table('jeb_users')->where('id', $validatedData['user_id'])->first();
                if ($user) {
                    $foundersData[] = [
                        'id' => $user->id,
                        'name' => ($user->firstname && $user->name) ? $user->firstname . ' ' . $user->name : $user->name,
                        'email' => $user->email,
                        'role' => 'Founder',
                        'startup_id' => $nextJebId
                    ];
                }
            }

            // Si aucun fondateur valide, on retourne une erreur
            if (empty($foundersData)) {
                return response()->json([
                    'success' => false,
                    'error' => 'Au moins un fondateur valide est requis (founders array ou user_id)'
                ], 422);
            }

            // Préparer les données pour l'insertion
            $startupData = [
                'jeb_id' => $nextJebId,
                'name' => $validatedData['name'],
                'legal_status' => $validatedData['legal_status'] ?? $validatedData['legalStatus'] ?? null,
                'address' => $validatedData['address'] ?? null,
                'email' => $validatedData['email'],
                'phone' => $validatedData['phone'] ?? null,
                'sector' => $validatedData['sector'],
                'maturity' => $validatedData['maturity'],
                'website' => $validatedData['website_url'] ?? $validatedData['website'] ?? null,
                'description' => $validatedData['description'] ?? null,
                'social_media_url' => $validatedData['social_media_url'] ?? $validatedData['socialMedia'] ?? null,
                'project_status' => $validatedData['project_status'] ?? $validatedData['projectStatus'] ?? null,
                'needs' => $validatedData['needs'] ?? null,
                'founders_data' => json_encode($foundersData),
                'has_image' => false,
                'image_path' => null,
                'created_at' => now(),
                'updated_at' => now(),
                'last_synced_at' => now()
            ];

            // Debug logging
            Log::info('About to insert startup with data:', [
                'startupData_keys' => array_keys($startupData),
                'startupData' => $startupData
            ]);

            // Insérer dans la base de données
            $startupId = DB::table('jeb_startups')->insertGetId($startupData);

            // Récupérer la startup créée
            $startup = DB::table('jeb_startups')
                ->where('id', $startupId)
                ->first();

            // Décoder les founders_data
            $startup->founders = json_decode($startup->founders_data ?? '[]', true);
            unset($startup->founders_data);

            return response()->json([
                'success' => true,
                'data' => $startup,
                'message' => 'Startup créée avec succès'
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error creating startup', [
                'error' => $e->getMessage(),
                'data' => $request->all()
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Erreur lors de la création de la startup'
            ], 500);
        }
    }

    /**
     * Get startup by ID
     */
    public function getStartup(int $startupId)
    {
        try {
            // First try to find by jeb_id
            $startup = DB::table('jeb_startups')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'legal_status',
                    'address',
                    'email',
                    'phone',
                    'sector',
                    'maturity',
                    'website',
                    'description',
                    'social_media_url',
                    'project_status',
                    'needs',
                    'founders_data',
                    'has_image',
                    'image_path',
                    'image_url',
                    'last_synced_at',
                    'created_at',
                    'updated_at'
                ])
                ->where('jeb_id', $startupId)
                ->first();

            // If not found by jeb_id, try to find by regular id
            if (!$startup) {
                $startup = DB::table('jeb_startups')
                    ->select([
                        'id',
                        'jeb_id',
                        'name',
                        'legal_status',
                        'address',
                        'email',
                        'phone',
                        'sector',
                        'maturity',
                        'website',
                        'description',
                        'social_media_url',
                        'project_status',
                        'needs',
                        'founders_data',
                        'has_image',
                        'image_path',
                        'image_url',
                        'last_synced_at',
                        'created_at',
                        'updated_at'
                    ])
                    ->where('id', $startupId)
                    ->first();
            }

            if (!$startup) {
                return response()->json([
                    'error' => 'Startup not found'
                ], 404);
            }

            // Décoder les founders_data JSON
            $startup->founders = json_decode($startup->founders_data ?? '[]', true);
            unset($startup->founders_data);

            return response()->json($startup);

        } catch (\Exception $e) {
            Log::error('Error retrieving startup', [
                'startup_id' => $startupId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Update startup by ID
     */
    public function updateStartup(Request $request, int $startupId)
    {
        try {
            // Find startup by jeb_id or regular id
            $startup = DB::table('jeb_startups')
                ->where('jeb_id', $startupId)
                ->orWhere('id', $startupId)
                ->first();

            if (!$startup) {
                return response()->json(['error' => 'Startup not found'], 404);
            }

            // Validate input
            $validatedData = $request->validate([
                'name' => 'sometimes|string|max:255',
                'description' => 'sometimes|string',
                'legal_status' => 'sometimes|string|max:100',
                'legalStatus' => 'sometimes|string|max:100', // camelCase version
                'project_status' => 'sometimes|string|max:100',
                'projectStatus' => 'sometimes|string|max:100', // camelCase version
                'maturity' => 'sometimes|string|max:100',
                'sector' => 'sometimes|string|max:255',
                'needs' => 'sometimes|string',
                'address' => 'sometimes|string|max:500',
                'email' => 'sometimes|email|max:255',
                'phone' => 'sometimes|string|max:50',
                'website' => 'sometimes|nullable|url|max:500',
                'website_url' => 'sometimes|nullable|url|max:500', // Support both field names
                'social_media_url' => 'sometimes|nullable|url|max:500',
                'socialMedia' => 'sometimes|nullable|url|max:500', // camelCase version
            ]);

            // Prepare data for update - map camelCase to snake_case columns
            $updateData = [];
            foreach ($validatedData as $key => $value) {
                switch ($key) {
                    case 'legalStatus':
                        $updateData['legal_status'] = $value;
                        break;
                    case 'projectStatus':
                        $updateData['project_status'] = $value;
                        break;
                    case 'socialMedia':
                        $updateData['social_media_url'] = $value;
                        break;
                    case 'website_url':
                        $updateData['website'] = $value;
                        break;
                    default:
                        $updateData[$key] = $value;
                        break;
                }
            }

            // Update startup
            DB::table('jeb_startups')
                ->where('id', $startup->id)
                ->update(array_merge($updateData, [
                    'updated_at' => now()
                ]));

            return response()->json([
                'success' => true,
                'message' => 'Startup updated successfully',
                'startup_id' => $startup->jeb_id ?? $startup->id
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation error updating startup', [
                'startup_id' => $startupId,
                'errors' => $e->errors(),
                'data' => $request->all()
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Validation failed',
                'details' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error updating startup', [
                'startup_id' => $startupId,
                'error' => $e->getMessage(),
                'data' => $request->all()
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Delete startup by ID
     */
    public function deleteStartup(int $startupId)
    {
        try {
            // Find startup by jeb_id or regular id
            $startup = DB::table('jeb_startups')
                ->where('jeb_id', $startupId)
                ->orWhere('id', $startupId)
                ->first();

            if (!$startup) {
                return response()->json(['error' => 'Startup not found'], 404);
            }

            // Delete image from storage if present
            if ($startup->has_image && $startup->image_path && \Storage::disk('public')->exists($startup->image_path)) {
                \Storage::disk('public')->delete($startup->image_path);
            }

            // Delete the startup
            DB::table('jeb_startups')->where('id', $startup->id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'Startup deleted successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Error deleting startup', [
                'startup_id' => $startupId,
                'error' => $e->getMessage()
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get all investors with pagination
     */
    public function getInvestors(Request $request)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);

            $investors = DB::table('jeb_investors')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'legal_status',
                    'address',
                    'email',
                    'phone',
                    'description',
                    'investor_type',
                    'investment_focus',
                    'has_image',
                    'image_path',
                    'created_at_jeb',
                    'created_at',
                    'updated_at'
                ])
                ->offset($skip)
                ->limit($limit)
                ->orderBy('name')
                ->get();

            return response()->json($investors);

        } catch (\Exception $e) {
            Log::error('Error retrieving investors', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get investor by ID
     */
    public function getInvestor(int $investorId)
    {
        try {
            $investor = DB::table('jeb_investors')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'legal_status',
                    'address',
                    'email',
                    'phone',
                    'description',
                    'investor_type',
                    'investment_focus',
                    'has_image',
                    'image_path',
                    'created_at_jeb',
                    'created_at',
                    'updated_at'
                ])
                ->where('jeb_id', $investorId)
                ->first();

            if (!$investor) {
                return response()->json([
                    'error' => 'Investor not found'
                ], 404);
            }

            return response()->json($investor);

        } catch (\Exception $e) {
            Log::error('Error retrieving investor', [
                'investor_id' => $investorId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get all news with pagination
     */
    public function getNews(Request $request)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);

            $news = DB::table('jeb_news')
                ->select([
                    'id',
                    'jeb_id',
                    'title',
                    'content',
                    'news_date',
                    'location',
                    'category',
                    'startup_id',
                    'has_image',
                    'image_path',
                    'image_url',
                    'created_at',
                    'updated_at'
                ])
                ->offset($skip)
                ->limit($limit)
                ->orderBy('news_date', 'desc')
                ->get();

            // Populate image_url as base64 data URL when image exists
            $news = $news->map(function ($item) {
                if ($item->has_image && $item->image_path) {
                    $dataUrl = $this->getBase64DataUrl($item->image_path);
                    if ($dataUrl) {
                        $item->image_url = $dataUrl;
                    }
                }
                return $item;
            });

            return response()->json($news);

        } catch (\Exception $e) {
            Log::error('Error retrieving news', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get news item by ID
     */
    public function getNewsItem(int $newsId)
    {
        try {
            $newsItem = DB::table('jeb_news')
                ->select([
                    'id',
                    'jeb_id',
                    'title',
                    'content',
                    'news_date',
                    'location',
                    'category',
                    'startup_id',
                    'has_image',
                    'image_path',
                    'image_url',
                    'created_at',
                    'updated_at'
                ])
                ->where('id', $newsId)
                ->first();

            if (!$newsItem) {
                return response()->json([
                    'error' => 'News item not found'
                ], 404);
            }

            // Populate base64 data URL if image exists
            if ($newsItem->has_image && $newsItem->image_path) {
                $dataUrl = $this->getBase64DataUrl($newsItem->image_path);
                if ($dataUrl) {
                    $newsItem->image_url = $dataUrl;
                }
            }

            return response()->json($newsItem);

        } catch (\Exception $e) {
            Log::error('Error retrieving news item', [
                'news_id' => $newsId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Create a news item
     */
    public function createNews(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'content' => 'nullable|string',
                'news_date' => 'nullable|date',
                'location' => 'nullable|string|max:255',
                'category' => 'nullable|string|max:100',
                'startup_id' => 'nullable|integer',
                'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            ]);

            // Generate next jeb_id
            $maxJebId = DB::table('jeb_news')->max('jeb_id');
            $nextJebId = $maxJebId ? $maxJebId + 1 : 1;

            // Insert base record
            $newsData = [
                'jeb_id' => $nextJebId,
                'title' => $validated['title'],
                'content' => $validated['content'] ?? null,
                'news_date' => $validated['news_date'] ?? now(),
                'location' => $validated['location'] ?? null,
                'category' => $validated['category'] ?? null,
                'startup_id' => $validated['startup_id'] ?? null,
                'has_image' => false,
                'image_path' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            $id = DB::table('jeb_news')->insertGetId($newsData);

            // Handle image upload if provided
            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $extension = $file->getClientOriginalExtension() ?: 'jpg';
                $filename = "jeb_images/news/{$nextJebId}.{$extension}";
                // store in public disk
                Storage::disk('public')->put($filename, file_get_contents($file->getRealPath()));

                // Build base64 data URL for immediate use
                $dataUrl = $this->getBase64DataUrl($filename);

                DB::table('jeb_news')->where('id', $id)->update([
                    'has_image' => true,
                    'image_path' => $filename,
                    'image_url' => $dataUrl,
                    'updated_at' => now(),
                ]);
            }

            $created = DB::table('jeb_news')->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'data' => $created,
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error creating news', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Update a news item by jeb_id
     */
    public function updateNews(Request $request, int $newsId)
    {
        try {
            $validated = $request->validate([
                'title' => 'sometimes|required|string|max:255',
                'content' => 'sometimes|nullable|string',
                'news_date' => 'sometimes|nullable|date',
                'location' => 'sometimes|nullable|string|max:255',
                'category' => 'sometimes|nullable|string|max:100',
                'startup_id' => 'sometimes|nullable|integer',
                'image' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            ]);

            $news = DB::table('jeb_news')->where('jeb_id', $newsId)->first();
            if (!$news) {
                return response()->json(['error' => 'News item not found'], 404);
            }

            $updateData = [];
            foreach (['title','content','news_date','location','category','startup_id'] as $field) {
                if (array_key_exists($field, $validated)) {
                    $updateData[$field] = $validated[$field];
                }
            }
            $updateData['updated_at'] = now();

            if (!empty($updateData)) {
                DB::table('jeb_news')->where('jeb_id', $newsId)->update($updateData);
            }

            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $extension = $file->getClientOriginalExtension() ?: 'jpg';
                $filename = "jeb_images/news/{$newsId}.{$extension}";
                Storage::disk('public')->put($filename, file_get_contents($file->getRealPath()));

                // Build base64 data URL
                $dataUrl = $this->getBase64DataUrl($filename);

                DB::table('jeb_news')->where('jeb_id', $newsId)->update([
                    'has_image' => true,
                    'image_path' => $filename,
                    'image_url' => $dataUrl,
                    'updated_at' => now(),
                ]);
            }

            $updated = DB::table('jeb_news')->where('jeb_id', $newsId)->first();
            return response()->json([
                'success' => true,
                'data' => $updated,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error updating news', [
                'news_id' => $newsId,
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Delete a news item by jeb_id
     */
    public function deleteNews(int $newsId)
    {
        try {
            $news = DB::table('jeb_news')->where('jeb_id', $newsId)->first();
            if (!$news) {
                return response()->json(['error' => 'News item not found'], 404);
            }

            // Delete image from storage if present
            if ($news->has_image && $news->image_path && Storage::disk('public')->exists($news->image_path)) {
                Storage::disk('public')->delete($news->image_path);
            }

            DB::table('jeb_news')->where('jeb_id', $newsId)->delete();

            return response()->json([
                'success' => true,
                'message' => 'News item deleted',
            ]);

        } catch (\Exception $e) {
            Log::error('Error deleting news', [
                'news_id' => $newsId,
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Build a base64 data URL from a file stored on the public disk
     */
    private function getBase64DataUrl(string $path): ?string
    {
        try {
            if (!Storage::disk('public')->exists($path)) {
                return null;
            }
            $content = Storage::disk('public')->get($path);
            $mime = Storage::disk('public')->mimeType($path) ?? 'image/jpeg';
            $base64 = base64_encode($content);
            return "data:" . $mime . ";base64," . $base64;
        } catch (\Throwable $e) {
            Log::warning('Failed generating base64 data URL', [
                'path' => $path,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Get all events with pagination
     */
    public function getEvents(Request $request)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);

            $events = DB::table('jeb_events')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'description',
                    'event_date',
                    'location',
                    'event_type',
                    'target_audience',
                    'has_image',
                    'image_path',
                    'image_url',
                    'created_at',
                    'updated_at'
                ])
                ->offset($skip)
                ->limit($limit)
                ->orderBy('event_date', 'asc')
                ->get();

            return response()->json($events);

        } catch (\Exception $e) {
            Log::error('Error retrieving events', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get event by ID
     */
    public function getEvent(int $eventId)
    {
        try {
            $event = DB::table('jeb_events')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'description',
                    'event_date',
                    'location',
                    'event_type',
                    'target_audience',
                    'has_image',
                    'image_path',
                    'image_url',
                    'created_at',
                    'updated_at'
                ])
                ->where('jeb_id', $eventId)
                ->first();

            if (!$event) {
                return response()->json([
                    'error' => 'Event not found'
                ], 404);
            }

            return response()->json($event);

        } catch (\Exception $e) {
            Log::error('Error retrieving event', [
                'event_id' => $eventId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Create an event
     */
    public function createEvent(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'sometimes|nullable|string',
                'event_date' => 'sometimes|nullable|date',
                'location' => 'sometimes|nullable|string|max:255',
                'event_type' => 'sometimes|nullable|string|max:100',
                'target_audience' => 'sometimes|nullable|string|max:255',
                'image' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            ]);

            // Generate next jeb_id for events
            $maxJebId = DB::table('jeb_events')->max('jeb_id');
            $nextJebId = $maxJebId ? $maxJebId + 1 : 1;

            $eventData = [
                'jeb_id' => $nextJebId,
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'event_date' => $validated['event_date'] ?? now(),
                'location' => $validated['location'] ?? null,
                'event_type' => $validated['event_type'] ?? null,
                'target_audience' => $validated['target_audience'] ?? null,
                'has_image' => false,
                'image_path' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            $id = DB::table('jeb_events')->insertGetId($eventData);

            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $extension = $file->getClientOriginalExtension() ?: 'jpg';
                $filename = "jeb_images/events/{$nextJebId}.{$extension}";
                Storage::disk('public')->put($filename, file_get_contents($file->getRealPath()));

                $dataUrl = $this->getBase64DataUrl($filename);

                DB::table('jeb_events')->where('id', $id)->update([
                    'has_image' => true,
                    'image_path' => $filename,
                    'image_url' => $dataUrl,
                    'updated_at' => now(),
                ]);
            }

            $created = DB::table('jeb_events')->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'data' => $created,
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error creating event', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Update an event by jeb_id
     */
    public function updateEvent(Request $request, int $eventId)
    {
        try {
            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'description' => 'sometimes|nullable|string',
                'event_date' => 'sometimes|nullable|date',
                'location' => 'sometimes|nullable|string|max:255',
                'event_type' => 'sometimes|nullable|string|max:100',
                'target_audience' => 'sometimes|nullable|string|max:255',
                'image' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
            ]);

            $event = DB::table('jeb_events')->where('jeb_id', $eventId)->first();
            if (!$event) {
                return response()->json(['error' => 'Event not found'], 404);
            }

            $updateData = [];
            foreach (['name','description','event_date','location','event_type','target_audience'] as $field) {
                if (array_key_exists($field, $validated)) {
                    $updateData[$field] = $validated[$field];
                }
            }
            $updateData['updated_at'] = now();

            if (!empty($updateData)) {
                DB::table('jeb_events')->where('jeb_id', $eventId)->update($updateData);
            }

            if ($request->hasFile('image')) {
                $file = $request->file('image');
                $extension = $file->getClientOriginalExtension() ?: 'jpg';
                $filename = "jeb_images/events/{$eventId}.{$extension}";
                Storage::disk('public')->put($filename, file_get_contents($file->getRealPath()));

                $dataUrl = $this->getBase64DataUrl($filename);

                DB::table('jeb_events')->where('jeb_id', $eventId)->update([
                    'has_image' => true,
                    'image_path' => $filename,
                    'image_url' => $dataUrl,
                    'updated_at' => now(),
                ]);
            }

            $updated = DB::table('jeb_events')->where('jeb_id', $eventId)->first();
            return response()->json([
                'success' => true,
                'data' => $updated,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error updating event', [
                'event_id' => $eventId,
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Delete an event by jeb_id or id
     */
    public function deleteEvent($eventId)
    {
        try {
            // Try to find by jeb_id first, then by id
            $event = DB::table('jeb_events')->where('jeb_id', $eventId)->first();
            if (!$event) {
                $event = DB::table('jeb_events')->where('id', $eventId)->first();
            }
            
            if (!$event) {
                return response()->json(['error' => 'Event not found'], 404);
            }

            if ($event->has_image && $event->image_path && Storage::disk('public')->exists($event->image_path)) {
                Storage::disk('public')->delete($event->image_path);
            }

            // Delete using the actual database id
            DB::table('jeb_events')->where('id', $event->id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'Event deleted',
            ]);

        } catch (\Exception $e) {
            Log::error('Error deleting event', [
                'event_id' => $eventId,
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Get all users with pagination
     */
    public function getUsers(Request $request)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);

            $users = DB::table('jeb_users')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'email',
                    'role',
                    'founder_id',
                    'investor_id',
                    'has_image',
                    'image_path',
                    'created_at',
                    'updated_at'
                ])
                ->offset($skip)
                ->limit($limit)
                ->orderBy('name')
                ->get();

            return response()->json($users);

        } catch (\Exception $e) {
            Log::error('Error retrieving users', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get user by ID
     */
    public function getUser(int $userId)
    {
        try {
            $user = DB::table('jeb_users')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'email',
                    'role',
                    'founder_id',
                    'investor_id',
                    'has_image',
                    'image_path',
                    'created_at',
                    'updated_at'
                ])
                ->where('jeb_id', $userId)
                ->first();

            if (!$user) {
                return response()->json([
                    'error' => 'User not found'
                ], 404);
            }

            return response()->json($user);

        } catch (\Exception $e) {
            Log::error('Error retrieving user', [
                'user_id' => $userId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get user by email
     */
    public function getUserByEmail(string $email)
    {
        try {
            $user = DB::table('jeb_users')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'email',
                    'role',
                    'founder_id',
                    'investor_id',
                    'has_image',
                    'image_path',
                    'created_at',
                    'updated_at'
                ])
                ->where('email', $email)
                ->first();

            if (!$user) {
                return response()->json([
                    'error' => 'User not found'
                ], 404);
            }

            return response()->json($user);

        } catch (\Exception $e) {
            Log::error('Error retrieving user by email', [
                'email' => $email,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Update a user by jeb_id
     */
    public function updateUser(Request $request, int $userId)
    {
        try {
            $validated = $request->validate([
                'name' => 'sometimes|nullable|string|max:255',
                'firstname' => 'sometimes|nullable|string|max:255',
                'email' => 'sometimes|nullable|email|max:255',
                'role' => 'sometimes|nullable|string|max:50',
            ]);

            $user = DB::table('jeb_users')->where('jeb_id', $userId)->first();
            if (!$user) {
                return response()->json(['error' => 'User not found'], 404);
            }

            $updateData = [];
            foreach (['name','firstname','email','role'] as $field) {
                if (array_key_exists($field, $validated)) {
                    $updateData[$field] = $validated[$field];
                }
            }
            $updateData['updated_at'] = now();

            if (!empty($updateData)) {
                DB::table('jeb_users')->where('jeb_id', $userId)->update($updateData);
            }

            $updated = DB::table('jeb_users')->where('jeb_id', $userId)->first();
            return response()->json([
                'success' => true,
                'data' => $updated,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error updating user', [
                'user_id' => $userId,
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'error' => 'Internal server error',
            ], 500);
        }
    }

    /**
     * Get all partners with pagination
     */
    public function getPartners(Request $request)
    {
        try {
            $skip = $request->get('skip', 0);
            $limit = $request->get('limit', 100);

            $partners = DB::table('jeb_partners')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'legal_status',
                    'address',
                    'email',
                    'phone',
                    'description',
                    'partnership_type',
                    'has_image',
                    'image_path',
                    'created_at_jeb',
                    'created_at',
                    'updated_at'
                ])
                ->offset($skip)
                ->limit($limit)
                ->orderBy('name')
                ->get();

            return response()->json($partners);

        } catch (\Exception $e) {
            Log::error('Error retrieving partners', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }

    /**
     * Get partner by ID
     */
    public function getPartner(int $partnerId)
    {
        try {
            $partner = DB::table('jeb_partners')
                ->select([
                    'id',
                    'jeb_id',
                    'name',
                    'legal_status',
                    'address',
                    'email',
                    'phone',
                    'description',
                    'partnership_type',
                    'has_image',
                    'image_path',
                    'created_at_jeb',
                    'created_at',
                    'updated_at'
                ])
                ->where('jeb_id', $partnerId)
                ->first();

            if (!$partner) {
                return response()->json([
                    'error' => 'Partner not found'
                ], 404);
            }

            return response()->json($partner);

        } catch (\Exception $e) {
            Log::error('Error retrieving partner', [
                'partner_id' => $partnerId,
                'error' => $e->getMessage()
            ]);
            return response()->json(['error' => 'Internal server error'], 500);
        }
    }
}
