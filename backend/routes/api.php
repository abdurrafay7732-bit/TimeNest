<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\AppealController;
use App\Http\Controllers\AttachmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CapsuleController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::get('/shared-capsules/{token}', [CapsuleController::class, 'shared'])->middleware('throttle:60,1');
Route::get('/shared-capsules/{token}/attachments/{attachment}', [CapsuleController::class, 'sharedAttachment'])->middleware('throttle:60,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/dashboard', [CapsuleController::class, 'dashboard']);
    Route::get('/capsules/received', [CapsuleController::class, 'received']);
    Route::post('/capsules/{capsule}/lock', [CapsuleController::class, 'lock']);
    Route::apiResource('capsules', CapsuleController::class);

    Route::get('/attachments/{attachment}/download', [AttachmentController::class, 'download']);
    Route::delete('/attachments/{attachment}', [AttachmentController::class, 'destroy']);

    Route::get('/appeals', [AppealController::class, 'index']);
    Route::post('/appeals', [AppealController::class, 'store']);

    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'password']);

    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{user}', [AdminController::class, 'destroyUser']);
        Route::get('/deliveries', [AdminController::class, 'deliveries']);
        Route::get('/appeals', [AdminController::class, 'appeals']);
        Route::post('/appeals/{appeal}/approve', [AdminController::class, 'approveAppeal']);
        Route::post('/appeals/{appeal}/reject', [AdminController::class, 'rejectAppeal']);
    });
});
