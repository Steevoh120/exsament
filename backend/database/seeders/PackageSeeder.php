<?php

namespace Database\Seeders;

use App\Models\Package;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PackageSeeder extends Seeder
{
    public function run(): void
    {
        $packages = [
            ['uuid' => (string) Str::uuid(), 'name' => 'Starter Growth', 'description' => 'A flexible entry package for new investors.', 'minimum_amount' => 500, 'maximum_amount' => 9999, 'return_rate' => 8.00, 'duration_days' => 30],
            ['uuid' => (string) Str::uuid(), 'name' => 'Steady Builder', 'description' => 'Balanced growth for consistent investors.', 'minimum_amount' => 10000, 'maximum_amount' => 49999, 'return_rate' => 12.00, 'duration_days' => 60],
            ['uuid' => (string) Str::uuid(), 'name' => 'Wealth Builder', 'description' => 'A longer-term package for growing portfolios.', 'minimum_amount' => 50000, 'maximum_amount' => 149999, 'return_rate' => 18.00, 'duration_days' => 90],
            ['uuid' => (string) Str::uuid(), 'name' => 'Premium Growth', 'description' => 'Enhanced returns for larger investments.', 'minimum_amount' => 150000, 'maximum_amount' => 499999, 'return_rate' => 25.00, 'duration_days' => 120],
            ['uuid' => (string) Str::uuid(), 'name' => 'Professional', 'description' => 'A high-value package for experienced investors.', 'minimum_amount' => 500000, 'maximum_amount' => 999999, 'return_rate' => 32.00, 'duration_days' => 180],
            ['uuid' => (string) Str::uuid(), 'name' => 'Enterprise', 'description' => 'Designed for substantial portfolio allocations.', 'minimum_amount' => 1000000, 'maximum_amount' => 4999999, 'return_rate' => 40.00, 'duration_days' => 270],
            ['uuid' => (string) Str::uuid(), 'name' => 'Elite Reserve', 'description' => 'Our highest tier for exceptional investments.', 'minimum_amount' => 5000000, 'maximum_amount' => null, 'return_rate' => 50.00, 'duration_days' => 365],
        ];

        foreach ($packages as $package) {
            Package::updateOrCreate(['name' => $package['name']], $package);
        }
    }
}
