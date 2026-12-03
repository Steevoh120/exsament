<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Package extends Model
{
    protected $fillable = ['name', 'description', 'minimum_amount', 'maximum_amount', 'return_rate', 'duration_days', 'is_active'];
    protected static function booted(): void
    {
        static::creating(fn(Package $model) => $model->uuid ??= (string) Str::uuid());
    }
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'minimum_amount' => 'decimal:2', 'maximum_amount' => 'decimal:2', 'return_rate' => 'decimal:2', 'duration_days' => 'decimal:4'];
    }
}
