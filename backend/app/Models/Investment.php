<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Investment extends Model
{
    protected $fillable = ['user_id', 'reference', 'package_id', 'amount', 'earned_amount', 'return_rate', 'status', 'started_at', 'ends_at'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'return_rate' => 'decimal:2', 'earned_amount' => 'decimal:2', 'started_at' => 'datetime', 'ends_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::creating(fn(Investment $investment) => $investment->uuid ??= (string) Str::uuid());
    }

    public function package()
    {
        return $this->belongsTo(Package::class);
    }
}
