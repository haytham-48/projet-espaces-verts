<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'password' => 'required|string|min:6|confirmed',
            'role'     => [
                'nullable',
                'string',
                function ($attribute, $value, $fail) {
                    // Allowed values: "" (viewer), "garden", "plant", "garden,plant"
                    $allowed = ['', 'garden', 'plant', 'garden,plant'];
                    if (!in_array($value ?? '', $allowed, true)) {
                        $fail('Le rôle sélectionné est invalide.');
                    }
                },
            ],
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $user = User::create([
            'name'     => $request->name,
            'username' => $request->username,
            'password' => Hash::make($request->password),
            'role'     => $request->role ?? '',
        ]);

        return response()->json([
            'message' => 'Utilisateur enregistré avec succès',
            'user'    => $user
        ], 201);
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $user = User::where('username', $request->username)->first();
        
        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'username' => ['Les informations d\'identification fournies sont incorrectes.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie',
            'user'    => $user,
            'token'   => $token
        ]);
    }

    public function logout(Request $request)
    {
        if (method_exists($request->user(), 'tokens')) {
            $request->user()->tokens()->delete();
        }
        
        return response()->json([
            'message' => 'Déconnexion réussie'
        ]);
    }
    
    public function user(Request $request)
    {
        return response()->json($request->user());
    }
}
