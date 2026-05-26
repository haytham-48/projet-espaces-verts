<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\JardinierController;
use App\Http\Controllers\API\JardinController;
use App\Http\Controllers\API\PlanteController;
use App\Http\Controllers\API\ContenuController;
use App\Http\Controllers\API\UserController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    
    // Admin user routes
    Route::get('/users', [UserController::class, 'index']);
    Route::put('/users/{id}/role', [UserController::class, 'updateRole']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);
    
    // Jardinier routes - Admin only in a real application
    Route::apiResource('jardiniers', JardinierController::class);
    
    // Plante routes
    Route::apiResource('plantes', PlanteController::class);
    
    // Jardin routes
    Route::apiResource('jardins', JardinController::class);
    
    // Contenu routes
    Route::apiResource('contenus', ContenuController::class);
}); 