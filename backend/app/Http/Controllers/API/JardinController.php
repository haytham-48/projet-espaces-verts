<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Jardin;
use Illuminate\Support\Facades\Validator;

class JardinController extends Controller
{
    /**
     * List all gardens. All authenticated users can view.
     */
    public function index(Request $request)
    {
        if ($request->has('ville')) {
            $jardins = Jardin::with('user')->where('ville', $request->ville)->get();
        } else {
            $jardins = Jardin::with('user')->get();
        }
        
        return response()->json($jardins);
    }

    /**
     * Create a new garden. Requires 'garden' role.
     */
    public function store(Request $request)
    {
        if (!$request->user()->hasRole('garden')) {
            return response()->json(['message' => 'Non autorisé : rôle jardinier requis'], 403);
        }

        $validator = Validator::make($request->all(), [
            'nomJardin' => 'required|string|max:255',
            'adresse'   => 'required|string|max:255',
            'ville'     => 'required|string|max:255',
            'superficie' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $jardin = Jardin::create([
            'nomJardin'  => $request->nomJardin,
            'adresse'    => $request->adresse,
            'ville'      => $request->ville,
            'superficie' => $request->superficie,
            'user_id'    => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Jardin créé avec succès',
            'jardin'  => $jardin
        ], 201);
    }

    /**
     * Show a single garden. All authenticated users can view.
     */
    public function show(string $id)
    {
        $jardin = Jardin::find($id);
        
        if (!$jardin) {
            return response()->json(['message' => 'Jardin non trouvé'], 404);
        }
        
        return response()->json($jardin);
    }

    /**
     * Update a garden. Requires 'garden' role and ownership.
     */
    public function update(Request $request, string $id)
    {
        $isAdmin = $request->user()->hasRole('admin');
        if (!$isAdmin && !$request->user()->hasRole('garden')) {
            return response()->json(['message' => 'Non autorisé : rôle jardinier requis'], 403);
        }

        $jardin = Jardin::find($id);
        
        if (!$jardin) {
            return response()->json(['message' => 'Jardin non trouvé'], 404);
        }

        if (!$isAdmin && $jardin->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé : vous ne pouvez modifier que vos propres jardins'], 403);
        }
        
        $validator = Validator::make($request->all(), [
            'nomJardin'  => 'sometimes|required|string|max:255',
            'adresse'    => 'sometimes|required|string|max:255',
            'ville'      => 'sometimes|required|string|max:255',
            'superficie' => 'sometimes|required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        if ($request->has('nomJardin'))  $jardin->nomJardin  = $request->nomJardin;
        if ($request->has('adresse'))    $jardin->adresse    = $request->adresse;
        if ($request->has('ville'))      $jardin->ville      = $request->ville;
        if ($request->has('superficie')) $jardin->superficie = $request->superficie;
        
        $jardin->save();
        
        return response()->json([
            'message' => 'Jardin mis à jour avec succès',
            'jardin'  => $jardin
        ]);
    }

    /**
     * Delete a garden. Requires 'garden' role and ownership, or 'admin'.
     */
    public function destroy(Request $request, string $id)
    {
        $isAdmin = $request->user()->hasRole('admin');
        if (!$isAdmin && !$request->user()->hasRole('garden')) {
            return response()->json(['message' => 'Non autorisé : rôle jardinier requis'], 403);
        }

        $jardin = Jardin::find($id);
        
        if (!$jardin) {
            return response()->json(['message' => 'Jardin non trouvé'], 404);
        }

        if (!$isAdmin && $jardin->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Non autorisé : vous ne pouvez supprimer que vos propres jardins'], 403);
        }
        
        $jardin->delete();
        
        return response()->json([
            'message' => 'Jardin supprimé avec succès'
        ]);
    }
}
