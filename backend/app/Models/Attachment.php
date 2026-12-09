<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attachment extends Model
{
    protected $fillable = ['capsule_id', 'original_name', 'path', 'mime_type', 'size', 'kind'];

    public function capsule(): BelongsTo
    {
        return $this->belongsTo(Capsule::class);
    }
}
