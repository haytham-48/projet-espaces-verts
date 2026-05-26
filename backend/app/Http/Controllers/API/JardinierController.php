<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Jardinier;
use Illuminate\Support\Facades\Validator;

class JardinierController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $jardiniers = Jardinier::all();
        return response()->json($jardiniers);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'NomJardinier' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'date_embauche' => 'required|date',
            'login' => 'required|string|max:255|unique:jardiniers',
            'mdp' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $jardinier = Jardinier::create([
            'NomJardinier' => $request->NomJardinier,
            'prenom' => $request->prenom,
            'date_embauche' => $request->date_embauche,
            'login' => $request->login,
            'mdp' => bcrypt($request->mdp),
        ]);

        return response()->json([
            'message' => 'Jardinier créé avec succès',
            'jardinier' => $jardinier
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $jardinier = Jardinier::find($id);
        
        if (!$jardinier) {
            return response()->json([
                'message' => 'Jardinier non trouvé'
            ], 404);
        }
        
        return response()->json($jardinier);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $jardinier = Jardinier::find($id);
        
        if (!$jardinier) {
            return response()->json([
                'message' => 'Jardinier non trouvé'
            ], 404);
        }
        
        $validator = Validator::make($request->all(), [
            'NomJardinier' => 'sometimes|required|string|max:255',
            'prenom' => 'sometimes|required|string|max:255',
            'date_embauche' => 'sometimes|required|date',
            'login' => 'sometimes|required|string|max:255|unique:jardiniers,login,' . $id . ',NumJardinier',
            'mdp' => 'sometimes|required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        if ($request->has('NomJardinier')) $jardinier->NomJardinier = $request->NomJardinier;
        if ($request->has('prenom')) $jardinier->prenom = $request->prenom;
        if ($request->has('date_embauche')) $jardinier->date_embauche = $request->date_embauche;
        if ($request->has('login')) $jardinier->login = $request->login;
        if ($request->has('mdp')) $jardinier->mdp = bcrypt($request->mdp);
        
        $jardinier->save();
        
        return response()->json([
            'message' => 'Jardinier mis à jour avec succès',
            'jardinier' => $jardinier
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $jardinier = Jardinier::find($id);
        
        if (!$jardinier) {
            return response()->json([
                'message' => 'Jardinier non trouvé'
            ], 404);
        }
        
        $jardinier->delete();
        
        return response()->json([
            'message' => 'Jardinier supprimé avec succès'
        ]);
    }
}
