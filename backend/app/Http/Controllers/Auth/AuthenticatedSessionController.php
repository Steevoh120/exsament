<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use App\Models\User;

class AuthenticatedSessionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        // `phone` is still accepted so older clients keep working.
        $request->merge(['login' => trim((string) $request->input('login', $request->input('phone')))]);
        $validated = $request->validate(['login' => ['required', 'string', 'max:255'], 'password' => ['required', 'string', 'min:4']]);
        $field = str_contains($validated['login'], '@') ? 'email' : 'phone';
        $identifier = $field === 'email' ? Str::lower($validated['login']) : $validated['login'];
        $user = User::where($field, $identifier)->first();
        if ($user && ! $user->is_active) return response()->json(['message' => 'The provided credentials are incorrect.'], 422);
        if (!Auth::attempt([$field => $identifier, 'password' => $validated['password']])) return response()->json(['message' => 'The provided credentials are incorrect.'], 422);
        $request->session()->regenerate();
        $request->user()->forceFill(['last_login' => now()])->save();
        return response()->json(['message' => 'Signed in successfully.', 'user' => $request->user()]);
    }

    public function destroy(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return response()->json(['message' => 'Signed out successfully.']);
    }
}
