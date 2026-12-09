<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeliveryRecord extends Model
{
    protected $fillable = ['capsule_id', 'recipient_id', 'status', 'sent_at', 'error'];

    protected $casts = ['sent_at' => 'datetime'];

    public function capsule(): BelongsTo
    {
        return $this->belongsTo(Capsule::class);
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(Recipient::class);
    }
}
