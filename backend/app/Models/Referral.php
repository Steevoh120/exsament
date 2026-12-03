<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Referral extends Model
{
    protected $fillable = ['user_id', 'referrer_id', 'paid', 'paid_amount', 'paid_date'];

     protected static function booted(): void
    {
        static::creating(function (Referral $referral) {
            $referral->uuid ??= (string) Str::uuid();
        });
    }

    protected function casts(): array
    {
        return ['paid' => 'boolean', 'paid_amount' => 'decimal:2', 'paid_date' => 'datetime'];
    }

    public function referrer()
    {
        return $this->belongsTo(User::class, 'referrer_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
