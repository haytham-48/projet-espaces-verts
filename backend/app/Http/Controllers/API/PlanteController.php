<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Plante;
use Illuminate\Support\Facades\Validator;

class PlanteController extends Controller
{
    /**
     * List all plants. All authenticated users can view.
     */
    public function index()
    {
        $plantes = Plante::with('user')->get();
        return response()->json($plantes);
    }

    /**
     * Create a new plant. Requires 'plant' role.
     */
    public function store(Request $request)
    {
        if (!$request->user()->hasRole('plant')) {
            return response()->json(['message' => 'Non autorisé : rôle gestionnaire de plantes requis'], 403);
        }

        $validator = Validator::make($request->all(), [
            'NomP'    => 'required|string|max:255',
            'origine' => 'required|string|max:255',
            'prix'    => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $plante = Plante::create([
            'NomP'    => $request->NomP,
            'origine' => $request->origine,
            'prix'    => $request->prix,
            'user_id' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Plante créée avec succès',
            'plante'  => $plante
        ], 201);
    }

    /**
     * Show a single plant. All authenticated users can view.
     */
    public function show(string $id)
    {
        $plante = Plante::find($id);
        
        if (!$plante) {
            return response()->json(['message' => 'Plante non trouvée'], 404);
        }
        
        return response()->json($plante);
    }

    /**
     * Update a plant. Requires 'plant' role and ownership.
     */
    public function update(Request $request, string $id)
    {
        $isAdmin = $request->user()->hasRole('admin');
        if (!$isAdmin && !$request->user()->hasRole('plant')) {
            return response()->json(['message' => 'Non autorisé : rôle gestionnaire de plantes requis'], 403);
        }

        $plante = Plante::find($id);
        
        if (!$plante) {
            return response()->json(['message' => 'Plante non trouvée'], 404);
        }

        if (!$isAdmin && $plante->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé : vous ne pouvez modifier que vos propres plantes'], 403);
        }
        
        $validator = Validator::make($request->all(), [
            'NomP'    => 'sometimes|required|string|max:255',
            'origine' => 'sometimes|required|string|max:255',
            'prix'    => 'sometimes|required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        if ($request->has('NomP'))    $plante->NomP    = $request->NomP;
        if ($request->has('origine')) $plante->origine = $request->origine;
        if ($request->has('prix'))    $plante->prix    = $request->prix;
        
        $plante->save();
        
        return response()->json([
            'message' => 'Plante mise à jour avec succès',
            'plante'  => $plante
        ]);
    }

    /**
     * Delete a plant. Requires 'plant' role and ownership, or 'admin'.
     */
    public function destroy(Request $request, string $id)
    {
        $isAdmin = $request->user()->hasRole('admin');
        if (!$isAdmin && !$request->user()->hasRole('plant')) {
            return response()->json(['message' => 'Non autorisé : rôle gestionnaire de plantes requis'], 403);
        }

        $plante = Plante::find($id);
        
        if (!$plante) {
            return response()->json(['message' => 'Plante non trouvée'], 404);
        }

        if (!$isAdmin && $plante->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé : vous ne pouvez supprimer que vos propres plantes'], 403);
        }
        
        $plante->delete();
        
        return response()->json([
            'message' => 'Plante supprimée avec succès'
        ]);
    }
}
