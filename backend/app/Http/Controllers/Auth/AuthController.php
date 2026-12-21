<?php

namespace App\Http\Controllers\Auth;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\JebUser;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;
use App\Mail\UserRegisteredMail;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    /**
     * Handle user login
     */
    public function login(Request $request)
    {
        // Validation des données d'entrée
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // Recherche de l'utilisateur dans jeb_users
        $user = JebUser::where('email', $request->email)->first();

        // Vérifier si l'utilisateur existe
        if (!$user) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants fournis sont incorrects.'],
            ]);
        }

        // Si le mot de passe est NULL, demander de réinitialiser
        if (is_null($user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Votre mot de passe doit être défini. Veuillez utiliser la fonction "Mot de passe oublié" pour créer votre mot de passe.',
                'action_required' => 'reset_password',
            ], 422);
        }

        // Vérification du mot de passe
        if (!Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants fournis sont incorrects.'],
            ]);
        }

        // Vérifier que l'email est vérifié
        if (!$user->hasVerifiedEmail()) {
            return response()->json([
                'success' => false,
                'message' => 'Votre adresse email doit être vérifiée avant de pouvoir vous connecter. Veuillez vérifier votre boîte mail.',
                'action_required' => 'email_verification',
                'can_resend' => true,
                'user_email' => $user->email,
            ], 422);
        }

        // Génération d'un token API
        $token = $user->createToken('api-token')->plainTextToken;

        // Retourner le token et les informations utilisateur filtrées
        return response()->json([
            'success' => true,
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'firstname' => $user->firstname,
                    'email' => $user->email,
                    'bio' => $user->bio,
                    'phone' => $user->phone,
                    'location' => $user->location,
                    'role' => $user->role,
                    'image_url' => $user->image_url,
                ],
            ],
            'message' => 'Connexion réussie',
        ]);
    }

    /**
     * Handle user registration
     */
    public function register(Request $request)
    {
        try {
            // Validation des données d'entrée
            $validatedData = $request->validate([
                'name' => 'required|string|max:255',
                'firstname' => 'nullable|string|max:255',
                'email' => 'required|string|email|max:255',
                'password' => 'required|string|min:8|confirmed',
                'role' => 'required|string|in:founder,investor',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        }

        // Vérifier si l'utilisateur existe déjà dans jeb_users
        $existingUser = JebUser::where('email', $validatedData['email'])->first();

        if ($existingUser) {
            // Si l'utilisateur existe et a un mot de passe NULL, compléter l'enregistrement
            if (is_null($existingUser->password) &&
                ($existingUser->role === null || $existingUser->role === $validatedData['role'])) {
                $updateData = [
                    'password' => Hash::make($validatedData['password']),
                    'role' => $validatedData['role'],
                ];

                // Assigner investor_id ou founder_id selon le rôle si pas déjà défini
                if (isset($validatedData['role']) && $validatedData['role'] === 'investor' && is_null($existingUser->investor_id)) {
                    $maxInvestorId = JebUser::max('investor_id');
                    $updateData['investor_id'] = $maxInvestorId ? $maxInvestorId + 1 : 1;
                } elseif (isset($validatedData['role']) && $validatedData['role'] === 'founder' && is_null($existingUser->founder_id)) {
                    $maxFounderId = JebUser::max('founder_id');
                    $updateData['founder_id'] = $maxFounderId ? $maxFounderId + 1 : 1;
                }

                $existingUser->update($updateData);

                // Envoyer l'email de vérification si l'email n'est pas vérifié
                if (!$existingUser->hasVerifiedEmail()) {
                    $existingUser->sendEmailVerificationNotification();
                }

                // Générer un token
                $token = $existingUser->createToken('api-token')->plainTextToken;

                return response()->json([
                    'success' => true,
                    'data' => [
                        'token' => $token,
                        'user' => [
                            'id' => $existingUser->id,
                            'name' => $existingUser->name,
                            'firstname' => $existingUser->firstname,
                            'email' => $existingUser->email,
                            'bio' => $existingUser->bio,
                            'phone' => $existingUser->phone,
                            'location' => $existingUser->location,
                            'role' => $existingUser->role,
                        ],
                    ],
                    'message' => 'Enregistrement complété avec succès.',
                ], 201);
            } else {
                // Si l'utilisateur existe déjà avec un mot de passe
                return response()->json([
                    'success' => false,
                    'errors' => [
                        'email' => ['Cette adresse email est déjà utilisée.']
                    ],
                ], 422);
            }
        }

        // Générer le prochain jeb_id
        $maxJebId = JebUser::max('jeb_id');
        $nextJebId = $maxJebId ? $maxJebId + 1 : 1;

        // Préparer les données de création
        $userData = [
            'jeb_id' => $nextJebId,
            'name' => $validatedData['name'],
            'firstname' => $validatedData['firstname'] ?? null,
            'email' => $validatedData['email'],
            'password' => Hash::make($validatedData['password']),
            'role' => $validatedData['role'] ?? null,
        ];

        // Assigner investor_id ou founder_id selon le rôle
        if (isset($validatedData['role']) && $validatedData['role'] === 'investor') {
            $maxInvestorId = JebUser::max('investor_id');
            $userData['investor_id'] = $maxInvestorId ? $maxInvestorId + 1 : 1;
        } elseif (isset($validatedData['role']) && $validatedData['role'] === 'founder') {
            $maxFounderId = JebUser::max('founder_id');
            $userData['founder_id'] = $maxFounderId ? $maxFounderId + 1 : 1;
        }

        // Création d'un nouvel utilisateur
        $user = JebUser::create($userData);

        // Envoyer l'email de vérification
        try {
            $user->sendEmailVerificationNotification();
        } catch (\Exception $e) {
            // Log l'erreur mais ne fait pas échouer la création du compte
            \Log::error('Erreur envoi email vérification: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
        }

        // Générer un token
        $token = $user->createToken('api-token')->plainTextToken;

        // Envoyer l'email de bienvenue (désactivé temporairement)
        // try {
        //     Mail::to($user->email)->send(new UserRegisteredMail($user));
        // } catch (\Exception $e) {
        //     // Log l'erreur mais ne fait pas échouer la création du compte
        //     \Log::error('Erreur envoi email inscription: ' . $e->getMessage());
        // }

        return response()->json([
            'success' => true,
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'firstname' => $user->firstname,
                    'email' => $user->email,
                    'bio' => $user->bio,
                    'phone' => $user->phone,
                    'location' => $user->location,
                    'role' => $user->role,
                ],
            ],
            'message' => 'Nouvel utilisateur créé avec succès.',
        ], 201);
    }

    /**
     * Handle user logout
     */
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json(['success' => true, 'message' => 'Déconnexion réussie']);
    }

    /**
     * Get current authenticated user
     */
    public function getUser(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'firstname' => $user->firstname,
                    'email' => $user->email,
                    'role' => $user->role,
                    'has_image' => $user->has_image,
                    'image_path' => $user->image_path,
                    'image_url' => $user->image_url,
                ],
            ],
        ]);
    }

    /**
     * Update user profile
     */
    public function updateProfile(Request $request)
    {
        try {
            // Validation des données d'entrée
            $validatedData = $request->validate([
                'name' => 'nullable|string|max:255',
                'firstname' => 'nullable|string|max:255',
                'email' => 'nullable|string|email|max:255',
                'bio' => 'nullable|string|max:1000',
                'phone' => 'nullable|string|max:20',
                'location' => 'nullable|string|max:255',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        }

        $user = $request->user();

        // Vérifier si l'email existe déjà pour un autre utilisateur
        if (isset($validatedData['email']) && $validatedData['email'] !== $user->email) {
            $existingUser = JebUser::where('email', $validatedData['email'])
                                  ->where('id', '!=', $user->id)
                                  ->first();

            if ($existingUser) {
                return response()->json([
                    'success' => false,
                    'errors' => [
                        'email' => ['Cette adresse email est déjà utilisée.']
                    ],
                ], 422);
            }
        }

        // Mettre à jour les champs fournis
        $updateData = array_filter($validatedData, function($value) {
            return $value !== null;
        });

        if (!empty($updateData)) {
            $user->update($updateData);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'firstname' => $user->firstname,
                    'email' => $user->email,
                    'bio' => $user->bio,
                    'phone' => $user->phone,
                    'location' => $user->location,
                    'role' => $user->role,
                    'image_url' => $user->image_url,
                ],
            ],
            'message' => 'Profil mis à jour avec succès.',
        ]);
    }

    public function uploadAvatar(Request $request)
    {
        \Log::info('Avatar upload request received', [
            'user_id' => $request->user()->id,
            'has_file' => $request->hasFile('avatar'),
            'content_type' => $request->header('Content-Type'),
        ]);

        $user = $request->user();

        try {
            $request->validate([
                'avatar' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            ]);
        } catch (\Exception $e) {
            \Log::error('Avatar validation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Validation failed: ' . $e->getMessage(),
            ], 422);
        }

        try {
            // Get the uploaded file
            $avatarFile = $request->file('avatar');

            \Log::info('Processing avatar file', [
                'original_name' => $avatarFile->getClientOriginalName(),
                'mime_type' => $avatarFile->getMimeType(),
                'size' => $avatarFile->getSize(),
            ]);

            // Convert image to base64
            $imageData = file_get_contents($avatarFile->getRealPath());
            $base64 = base64_encode($imageData);
            $mimeType = $avatarFile->getMimeType();

            // Create data URL format: data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEA...
            $avatarBase64 = 'data:' . $mimeType . ';base64,' . $base64;

            \Log::info('Base64 conversion completed', [
                'base64_length' => strlen($avatarBase64),
                'user_id' => $user->id,
            ]);

            // Update user's image fields in database (store base64 in image_url column)
            $user->update([
                'has_image' => true,
                'image_path' => null, // Clear file path since we're using base64
                'image_url' => $avatarBase64 // Store base64 data in image_url
            ]);

            \Log::info('Database update completed', [
                'user_id' => $user->id,
            ]);

            // Log the avatar change
            \Log::info('Avatar updated for user', [
                'user_id' => $user->id,
                'new_avatar_size' => strlen($avatarBase64),
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'image_url' => $avatarBase64,
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'firstname' => $user->firstname,
                        'email' => $user->email,
                        'role' => $user->role,
                        'has_image' => true,
                        'image_path' => null,
                        'image_url' => $avatarBase64,
                    ],
                ],
                'message' => 'Avatar mis à jour avec succès.',
            ]);

        } catch (\Exception $e) {
            \Log::error('Avatar upload failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du téléchargement de l\'avatar: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function deleteAvatar(Request $request)
    {
        \Log::info('Avatar deletion request received', [
            'user_id' => $request->user()->id,
        ]);

        $user = $request->user();

        try {
            \Log::info('Deleting avatar', [
                'user_id' => $user->id,
                'had_avatar' => !empty($user->image_url),
            ]);

            // Update the user record to remove avatar
            $user->update([
                'has_image' => false,
                'image_path' => null,
                'image_url' => null
            ]);

            // Log the avatar deletion
            \Log::info('Avatar deleted for user', [
                'user_id' => $user->id,
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'firstname' => $user->firstname,
                        'email' => $user->email,
                        'role' => $user->role,
                        'has_image' => false,
                        'image_path' => null,
                        'image_url' => null,
                    ],
                ],
                'message' => 'Avatar supprimé avec succès.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'avatar: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function changePassword(Request $request)
    {
        \Log::info('Password change request received', [
            'user_id' => $request->user()->id,
        ]);

        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        $user = $request->user();

        try {
            // Verify current password
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Le mot de passe actuel est incorrect.',
                ], 400);
            }

            // Update password
            $user->update([
                'password' => Hash::make($request->new_password)
            ]);

            \Log::info('Password changed successfully for user', [
                'user_id' => $user->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Mot de passe modifié avec succès.',
            ]);

        } catch (\Exception $e) {
            \Log::error('Password change failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la modification du mot de passe: ' . $e->getMessage(),
            ], 500);
        }
    }
}
