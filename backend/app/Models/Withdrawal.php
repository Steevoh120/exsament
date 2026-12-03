<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Withdrawal extends Model
{
    protected $fillable = ['user_id', 'amount', 'method', 'status', 'phone', 'reference'];
    protected static function booted(): void
    {
        static::creating(fn(Withdrawal $model) => $model->uuid ??= (string) Str::uuid());
    }
    protected function casts(): array
    {
        return ['amount' => 'decimal:2'];
    }
}
