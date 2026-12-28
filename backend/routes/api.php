<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\DepositController;
use App\Http\Controllers\WithdrawalController;
use App\Http\Controllers\InvestmentController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReferralController;
use Illuminate\Http\Request;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;

Route::middleware([EncryptCookies::class, AddQueuedCookiesToResponse::class, StartSession::class])->group(function () {
    Route::post('/register', [RegisteredUserController::class, 'store']);
    Route::get('/referrals/lookup', [ReferralController::class, 'show']);
    Route::get('/packages', [InvestmentController::class, 'packages']);
    Route::middleware('auth:sanctum')->get('/referrals', [ReferralController::class, 'index']);
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);
    Route::post('/forgot-password', [PasswordResetController::class, 'sendLink'])->middleware('throttle:5,1');
    Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:10,1');

    Route::middleware('auth:web')->group(function () {
        Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);
        Route::patch('/profile', [ProfileController::class, 'update']);
        Route::patch('/profile/password', [ProfileController::class, 'updatePassword']);
        Route::get('/deposits', [DepositController::class, 'index']);
        Route::post('/deposits', [DepositController::class, 'store']);
        Route::get('/withdrawals', [WithdrawalController::class, 'index']);
        Route::post('/withdrawals', [WithdrawalController::class, 'store']);
        Route::get('/investments', [InvestmentController::class, 'index']);
        Route::get('/investments/{uuid}', [InvestmentController::class, 'show']);
        Route::post('/investments', [InvestmentController::class, 'store']);
        Route::get('/user', function (Request $request) {
            $user = $request->user();
            return response()->json($user->only(['uuid', 'name', 'phone', 'email', 'balance', 'investments', 'withdrawals', 'referral_code']));
        });
    });
});

Route::post('/deposit/GFVMMRIES4/callback', [DepositController::class, 'mpesaCallback'])->name('mpesacallback');
Route::post('/deposit/payments/validate', [DepositController::class, 'validatePayment'])->name('mpesavalidate');
Route::post('/deposit/payments/confirm', [DepositController::class, 'ConfirmPayment'])->name('mpesaconfirmation');
Route::get('c2b/register', [DepositController::class, 'register']);
