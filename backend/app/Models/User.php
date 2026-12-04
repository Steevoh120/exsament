<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = ['name', 'phone', 'email', 'password', 'referred_by', 'reference'];
    protected $hidden = ['password', 'remember_token'];

    protected static function booted(): void
    {
        static::creating(function (User $user) {
            $user->uuid ??= (string) Str::uuid();
            $user->referral_code ??= uniqid();
            $user->reference ??= strtoupper(Str::random(10));
        });
    }

    protected function casts(): array
    {
        return ['last_login' => 'datetime', 'is_active' => 'boolean', 'balance' => 'decimal:2', 'investments' => 'decimal:2', 'withdrawals' => 'decimal:2', 'password' => 'hashed'];
    }

    public function investments()
    {
        return $this->hasMany(Investment::class);
    }

    public function referralsReceived()
    {
        return $this->hasMany(Referral::class, 'referrer_id');
    }
}
