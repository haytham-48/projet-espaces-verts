<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    /**
     * Get a list of all users.
     * Only accessible to 'admin'.
     */
    public function index(Request $request)
    {
        if (!$request->user()->hasRole('admin')) {
            return response()->json(['message' => 'Non autorisé : accès administrateur requis'], 403);
        }

        // Return users, optionally excluding sensitive fields like password
        $users = User::select('id', 'name', 'username', 'role', 'created_at')->get();
        return response()->json($users);
    }

    /**
     * Update a user's role.
     * Only accessible to 'admin'.
     */
    public function updateRole(Request $request, $id)
    {
        if (!$request->user()->hasRole('admin')) {
            return response()->json(['message' => 'Non autorisé : accès administrateur requis'], 403);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        $validator = Validator::make($request->all(), [
            'role' => [
                'nullable',
                'string',
                function ($attribute, $value, $fail) {
                    $allowed = ['', 'garden', 'plant', 'garden,plant', 'admin'];
                    if (!in_array($value ?? '', $allowed, true)) {
                        $fail('Le rôle sélectionné est invalide.');
                    }
                },
            ],
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $user->role = $request->role ?? '';
        $user->save();

        return response()->json([
            'message' => 'Rôle mis à jour avec succès',
            'user'    => [
                'id'       => $user->id,
                'name'     => $user->name,
                'username' => $user->username,
                'role'     => $user->role,
            ]
        ]);
    }

    /**
     * Update a user's details (name, username, role).
     * Only accessible to 'admin'.
     */
    public function update(Request $request, $id)
    {
        if (!$request->user()->hasRole('admin')) {
            return response()->json(['message' => 'Non autorisé : accès administrateur requis'], 403);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name'     => 'sometimes|required|string|max:255',
            'username' => 'sometimes|required|string|max:255|unique:users,username,' . $id,
            'role' => [
                'nullable',
                'string',
                function ($attribute, $value, $fail) {
                    $allowed = ['', 'garden', 'plant', 'garden,plant', 'admin'];
                    if (!in_array($value ?? '', $allowed, true)) {
                        $fail('Le rôle sélectionné est invalide.');
                    }
                },
            ],
            'password' => 'nullable|string|min:6'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        if ($request->has('name')) $user->name = $request->name;
        if ($request->has('username')) $user->username = $request->username;
        if ($request->has('role')) $user->role = $request->role ?? '';
        
        if ($request->filled('password')) {
            $user->password = \Illuminate\Support\Facades\Hash::make($request->password);
        }

        $user->save();

        return response()->json([
            'message' => 'Utilisateur mis à jour avec succès',
            'user'    => [
                'id'       => $user->id,
                'name'     => $user->name,
                'username' => $user->username,
                'role'     => $user->role,
            ]
        ]);
    }

    /**
     * Delete a user.
     * Only accessible to 'admin'.
     */
    public function destroy(Request $request, $id)
    {
        if (!$request->user()->hasRole('admin')) {
            return response()->json(['message' => 'Non autorisé : accès administrateur requis'], 403);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        // Prevent admin from deleting themselves
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 403);
        }

        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé avec succès']);
    }
}
