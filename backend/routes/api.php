<?php

use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| All API routes use the /api prefix automatically.
| Authentication is handled via Laravel Sanctum SPA cookie-based auth.
|
*/

// -------------------------------------------------------
// Public Routes (no authentication required)
// -------------------------------------------------------

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// -------------------------------------------------------
// Authenticated Routes (sanctum cookie required)
// -------------------------------------------------------

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // ---------------------------------------------------
    // Admin Routes (require 'admin' role)
    // ---------------------------------------------------

    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::apiResource('users', UserController::class);
    });
});
