<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Capsule extends Model
{
    public const TYPES = ['personal', 'message', 'milestone'];
    public const CATEGORIES = [
        'letter', 'dream', 'goal', 'prediction', 'memory',
        'graduation', 'birthday_18', 'birthday_21', 'anniversary', 'career', 'future_goal', 'other',
    ];

    protected $fillable = ['user_id', 'type', 'category', 'title', 'description', 'content', 'status', 'unlock_at', 'locked_at', 'unlocked_at', 'share_token'];

    protected $casts = ['unlock_at' => 'datetime', 'locked_at' => 'datetime', 'unlocked_at' => 'datetime'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function recipients(): HasMany
    {
        return $this->hasMany(Recipient::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(Attachment::class);
    }

    public function deliveryRecords(): HasMany
    {
        return $this->hasMany(DeliveryRecord::class);
    }

    public function appeals(): HasMany
    {
        return $this->hasMany(AppealRequest::class);
    }

    public function isOwnedBy(User $user): bool
    {
        return $this->user_id === $user->id;
    }

    /** True when the content may be shown (never while locked). */
    public function isReadable(): bool
    {
        return in_array($this->status, ['draft', 'unlocked'], true);
    }

    /**
     * API representation. The content and attachment list are only included
     * when the capsule is NOT locked - this is the server-side time lock.
     */
    public function present(bool $detail = false): array
    {
        $this->loadMissing(['recipients', 'deliveryRecords']);
        $readable = $this->isReadable();
        $recipient = $this->recipients->first();

        $data = [
            'id' => $this->id,
            'type' => $this->type,
            'category' => $this->category,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'is_locked' => $this->status === 'locked',
            'unlock_at' => $this->unlock_at?->toIso8601String(),
            'locked_at' => $this->locked_at?->toIso8601String(),
            'unlocked_at' => $this->unlocked_at?->toIso8601String(),
            'share_url' => $this->share_token ? rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') . '/shared/' . $this->share_token : null,
            'created_at' => $this->created_at?->toIso8601String(),
            'recipient' => $recipient ? ['name' => $recipient->name, 'email' => $recipient->email] : null,
            'delivery_status' => $this->deliveryRecords->first()?->status,
            'attachments_count' => $this->attachments_count ?? $this->attachments()->count(),
            'sender' => $this->relationLoaded('user') ? $this->user->name : null,
            'server_time' => now()->toIso8601String(),
        ];

        if ($detail) {
            $data['content'] = $readable ? $this->content : null;
            $data['attachments'] = $readable
                ? $this->attachments->map(fn ($a) => [
                    'id' => $a->id, 'name' => $a->original_name, 'mime' => $a->mime_type,
                    'size' => $a->size, 'kind' => $a->kind,
                ])->values()
                : [];
        }

        return $data;
    }
}
