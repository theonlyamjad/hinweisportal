<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\HintController;
use App\Http\Controllers\Admin\AdminHintController;
use App\Http\Controllers\Admin\AdminUserController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/hints/track/{tracking_code}', [HintController::class, 'track']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/hints/{hint}/comments', [HintController::class, 'addComment']);

    //Notification routes
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}/read', [\App\Http\Controllers\NotificationController::class, 'markRead']);
    Route::patch('/notifications/read-all', [\App\Http\Controllers\NotificationController::class, 'markAllRead']);

    // Reporter routes
    Route::post('/hints', [HintController::class, 'store']);
    Route::get('/hints', [HintController::class, 'index']);
    Route::get('/hints/{hint}', [HintController::class, 'show']);

    // Admin routes
    Route::middleware('can:admin')->prefix('admin')->group(function () {
        Route::get('/hints', [AdminHintController::class, 'index']);
        Route::get('/hints/{hint}', [AdminHintController::class, 'show']);
        Route::patch('/hints/{hint}/status', [AdminHintController::class, 'updateStatus']);
        Route::post('/hints/{hint}/comments', [AdminHintController::class, 'addComment']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{user}/role', [AdminUserController::class, 'updateRole']);
        Route::post('/hints/{hint}/reveal-identity', [AdminHintController::class, 'revealIdentity']);
    });
});
