<?php

namespace App\Http\Controllers;

use App\Models\Withdrawal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class WithdrawalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(Withdrawal::where('user_id', $request->user()->id)->latest()->get()->makeHidden(['user_id', 'id']));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(['amount' => ['required', 'numeric', 'min:100', 'max:100000']]);

        $withdrawal = DB::transaction(function () use ($request, $validated) {
            $user = $request->user()->newQuery()->lockForUpdate()->findOrFail($request->user()->id);
            if ((float) $validated['amount'] > (float) $user->balance) throw ValidationException::withMessages(['amount' => 'Insufficient available balance.']);
            $user->decrement('balance', $validated['amount']);
            $user->increment('withdrawals', $validated['amount']);
            return Withdrawal::create(['user_id' => $user->id, 'amount' => $validated['amount'], 'method' => 'mpesa', 'status' => 'pending', 'phone' => $user->phone, 'reference' => strtoupper(uniqid())]);
        });
        return response()->json(['message' => 'Withdrawal request created.', 'withdrawal' => $withdrawal], 201);
    }
}
