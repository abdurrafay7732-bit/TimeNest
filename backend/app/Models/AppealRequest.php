<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppealRequest extends Model
{
    protected $fillable = ['capsule_id', 'user_id', 'requested_unlock_at', 'reason', 'status', 'admin_note', 'reviewed_by', 'reviewed_at'];

    protected $casts = ['requested_unlock_at' => 'datetime', 'reviewed_at' => 'datetime'];

    public function capsule(): BelongsTo
    {
        return $this->belongsTo(Capsule::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
