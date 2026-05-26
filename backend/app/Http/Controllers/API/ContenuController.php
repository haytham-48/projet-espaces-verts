<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Contenu;
use App\Models\Jardin;
use Illuminate\Support\Facades\Validator;

class ContenuController extends Controller
{
    /**
     * Display plant assignments for a specific garden.
     * Requires the garden to be owned by the authenticated user.
     */
    public function index(Request $request)
    {
        if (!$request->has('jardin_id')) {
            return response()->json([
                'message' => 'Le paramètre jardin_id est requis'
            ], 400);
        }

        // Verify the garden belongs to the authenticated user
        $jardin = Jardin::where('NumJ', $request->jardin_id)
                        ->where('user_id', $request->user()->id)
                        ->first();

        if (!$jardin) {
            return response()->json([
                'message' => 'Jardin non trouvé ou non autorisé'
            ], 404);
        }

        $contenus = Contenu::with('plante')
                           ->where('jardin_id', $request->jardin_id)
                           ->get();

        return response()->json($contenus);
    }

    /**
     * Assign a plant to a garden.
     * Requires 'plant' role and the garden must belong to the authenticated user.
     */
    public function store(Request $request)
    {
        if (!$request->user()->hasRole('plant')) {
            return response()->json([
                'message' => 'Non autorisé : rôle gestionnaire de plantes requis'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'jardin_id'       => 'required|exists:jardins,NumJ',
            'plante_id'       => 'required|exists:plantes,NumP',
            'quantite'        => 'required|integer|min:1',
            'date_plantation' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        // The target garden must belong to the authenticated user
        $jardin = Jardin::where('NumJ', $request->jardin_id)
                        ->where('user_id', $request->user()->id)
                        ->first();

        if (!$jardin) {
            return response()->json([
                'message' => 'Jardin non trouvé ou non autorisé : vous ne pouvez assigner des plantes qu\'à vos propres jardins'
            ], 403);
        }

        $contenu = Contenu::create([
            'jardin_id'       => $request->jardin_id,
            'plante_id'       => $request->plante_id,
            'quantite'        => $request->quantite,
            'date_plantation' => $request->date_plantation,
        ]);

        return response()->json([
            'message' => 'Plante ajoutée au jardin avec succès',
            'contenu' => $contenu
        ], 201);
    }

    /**
     * Show a single plant assignment.
     * Only accessible if the garden belongs to the authenticated user.
     */
    public function show(Request $request, string $id)
    {
        $contenu = Contenu::with(['plante', 'jardin'])
                        ->where('idContenue', $id)
                        ->first();

        if (!$contenu) {
            return response()->json([
                'message' => 'Contenu non trouvé'
            ], 404);
        }

        // Verify ownership via the garden's user_id
        $jardin = Jardin::where('NumJ', $contenu->jardin_id)
                        ->where('user_id', $request->user()->id)
                        ->first();

        if (!$jardin) {
            return response()->json([
                'message' => 'Non autorisé à accéder à ce contenu'
            ], 403);
        }

        return response()->json($contenu);
    }

    /**
     * Update a plant assignment (quantity, date).
     * Requires ownership of the garden.
     */
    public function update(Request $request, string $id)
    {
        $contenu = Contenu::find($id);

        if (!$contenu) {
            return response()->json([
                'message' => 'Contenu non trouvé'
            ], 404);
        }

        // Verify ownership via the garden's user_id
        $jardin = Jardin::where('NumJ', $contenu->jardin_id)
                        ->where('user_id', $request->user()->id)
                        ->first();

        if (!$jardin) {
            return response()->json([
                'message' => 'Non autorisé à modifier ce contenu'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'quantite'        => 'sometimes|required|integer|min:1',
            'date_plantation' => 'sometimes|required|date',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        if ($request->has('quantite'))        $contenu->quantite        = $request->quantite;
        if ($request->has('date_plantation')) $contenu->date_plantation = $request->date_plantation;

        $contenu->save();

        return response()->json([
            'message' => 'Contenu mis à jour avec succès',
            'contenu' => $contenu
        ]);
    }

    /**
     * Remove a plant assignment from a garden.
     * Requires ownership of the garden.
     */
    public function destroy(Request $request, string $id)
    {
        $contenu = Contenu::find($id);

        if (!$contenu) {
            return response()->json([
                'message' => 'Contenu non trouvé'
            ], 404);
        }

        // Verify ownership via the garden's user_id
        $jardin = Jardin::where('NumJ', $contenu->jardin_id)
                        ->where('user_id', $request->user()->id)
                        ->first();

        if (!$jardin) {
            return response()->json([
                'message' => 'Non autorisé à supprimer ce contenu'
            ], 403);
        }

        $contenu->delete();

        return response()->json([
            'message' => 'Plante supprimée du jardin avec succès'
        ]);
    }
}
