<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Referral;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RegisteredUserController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $request->merge(['email' => Str::lower(trim((string) $request->input('email')))]);
        $validated = $request->validate(['name' => ['required', 'string', 'max:255'], 'phone' => ['required', 'regex:/^0[17]\d{8}$/', 'unique:users,phone'], 'email' => ['required', 'email', 'max:255', 'unique:users,email'], 'password' => ['required', 'string', 'min:4', 'confirmed'], 'referral_code' => ['nullable', 'string', 'max:255']]);
        $referrer = $validated['referral_code'] ? User::where('referral_code', $validated['referral_code'])->where('is_active', true)->first() : null;
        if ($validated['referral_code'] && ! $referrer) {
            return response()->json(['message' => 'That referral link is no longer valid.'], 422);
        }
        $user = DB::transaction(function () use ($validated, $referrer) {
            $newUser = User::create(['name' => $validated['name'], 'phone' => $validated['phone'], 'email' => $validated['email'], 'password' => Hash::make($validated['password']), 'referred_by' => $referrer?->id]);
            if ($referrer) Referral::create(['user_id' => $newUser->id, 'referrer_id' => $referrer->id]);
            return $newUser;
        });
        Auth::login($user);
        $request->session()->regenerate();
        $user->forceFill(['last_login' => now()])->save();
        return response()->json(['message' => 'Account created.', 'user' => $user], 201);
    }
}
