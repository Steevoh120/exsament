<?php

namespace App\Http\Controllers;

use App\Models\Investment;
use App\Models\Package;
use App\Models\Referral;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class InvestmentController extends Controller
{
    public function packages()
    {
        return response()->json(Package::query()->where('is_active', true)->orderBy('minimum_amount')->get()->makeHidden(['id', 'is_active', 'created_at', 'updated_at']));
    }

    public function index(Request $request)
    {
        $investments = $request->user()->investments()
            ->select(['id', 'uuid', 'amount', 'reference', 'return_rate', 'earned_amount', 'status', 'started_at', 'ends_at', 'package_id'])
            ->with(['package:id,uuid,name,description,minimum_amount,maximum_amount,return_rate,duration_days'])
            ->latest('started_at')
            ->get();

        return response()->json($investments->map(fn(Investment $investment) => $this->investmentPayload($investment)));
    }

    public function show(Request $request, string $uuid)
    {
        $investment = $request->user()->investments()
            ->select(['id', 'uuid', 'reference', 'amount', 'return_rate', 'earned_amount', 'status', 'started_at', 'ends_at', 'package_id'])
            ->with(['package:id,uuid,name,description,minimum_amount,maximum_amount,return_rate,duration_days'])
            ->where('uuid', $uuid)
            ->firstOrFail();

        return response()->json($this->investmentPayload($investment));
    }

    private function investmentPayload(Investment $investment): array
    {
        return [
            'uuid' => $investment->uuid,
            'amount' => $investment->amount,
            'return_rate' => $investment->return_rate,
            'earned_amount' => $investment->earned_amount,
            'status' => $investment->status,
            'reference' => $investment->reference, 
            'started_at' => $investment->started_at,
            'ends_at' => $investment->ends_at,
            'package' => $investment->package ? [
                'name' => $investment->package->name,
                'description' => $investment->package->description,
                'minimum_amount' => $investment->package->minimum_amount,
                'maximum_amount' => $investment->package->maximum_amount,
                'return_rate' => $investment->package->return_rate,
                'duration_days' => $investment->package->duration_days,
            ] : null,
        ];
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'package_uuid' => ['required', 'uuid', Rule::exists('packages', 'uuid')->where('is_active', true)],
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $investment = DB::transaction(function () use ($request, $validated) {
            $user = $request->user()->newQuery()->lockForUpdate()->findOrFail($request->user()->id);
            $isFirstInvestment = ! $user->investments()->exists();
            $package = Package::where('uuid', $validated['package_uuid'])->where('is_active', true)->firstOrFail();
            $amount = (float) $validated['amount'];

            if ($amount < (float) $package->minimum_amount) {
                abort(422, 'The investment amount is below this package minimum.');
            }
            if ((float) $user->balance < $amount) {
                abort(422, 'Insufficient available balance.');
            }

            $user->decrement('balance', $amount);
            $user->increment('investments', $amount);

            $investment = Investment::create([
                'user_id' => $user->id,
                'package_id' => $package->id,
                'amount' => $amount,
                'return_rate' => $package->return_rate,
                'status' => 'active',
                'started_at' => now(),
                'reference'=> strtoupper(uniqid()),
                'ends_at' => now()->addSeconds((int) round((float) $package->duration_days * 86400)),
            ]);

            if ($isFirstInvestment) {
                $referral = Referral::where('user_id', $user->id)->where('paid', false)->lockForUpdate()->first();
                if ($referral) {
                    $bonus = round($amount * 0.07, 2);
                    $referral->update(['paid' => true, 'paid_amount' => $bonus, 'paid_date' => now()]);
                    $referrer = $referral->referrer()->lockForUpdate()->first();
                    $referrer?->increment('balance', $bonus);
                }
            }

            return $investment;
        });

        return response()->json(['message' => 'Investment created.', 'investment' => $investment], 201);
    }
}
