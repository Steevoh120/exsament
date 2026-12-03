<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;

class AuthenticatedSessionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $credentials = $request->validate(['phone' => ['required', 'regex:/^07\\d{8}$/'], 'password' => ['required', 'string', 'min:4']]);
        $user = User::where('phone', $credentials['phone'])->first();
        if ($user && ! $user->is_active) return response()->json(['message' => 'The provided credentials are incorrect.'], 422);
        if (!Auth::attempt($credentials)) return response()->json(['message' => 'The provided credentials are incorrect.'], 422);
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
