<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Deposit extends Model
{
    protected $fillable = ['user_id', 'merchant_request_id', 'amount', 'phone', 'method', 'status', 'transaction_id', 'reference'];
    protected static function booted(): void
    {
        static::creating(fn(Deposit $model) => $model->uuid ??= (string) Str::uuid());
    }
    protected function casts(): array
    {
        return ['amount' => 'decimal:2'];
    }
    
    public function user(){
        return $this->belongsTo(User::class);
    }
}
