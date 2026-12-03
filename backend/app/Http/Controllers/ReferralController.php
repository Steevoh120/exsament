<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReferralController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $referrals = $user->referralsReceived()->with('user:id,name,created_at')->latest()->get()->map(fn($referral) => [
            'id' => $referral->uuid,
            'name' => $referral->user?->name,
            'created_at' => $referral->created_at,
            'paid' => $referral->paid,
            'paid_amount' => $referral->paid_amount,
            'paid_date' => $referral->paid_date,
        ]);
        return response()->json(['referral_code' => $user->referral_code, 'referrals' => $referrals]);
    }

    public function show(Request $request): JsonResponse
    {
        $code = $request->query('code');
        $referrer = $code ? User::where('referral_code', $code)->where('is_active', true)->first(['id', 'name']) : null;
        if (! $referrer) return response()->json(['message' => 'Referral link not found.'], 404);
        return response()->json(['name' => $referrer->name]);
    }
}
