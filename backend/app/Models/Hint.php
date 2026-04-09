<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Hint extends Model
{
    protected $fillable = [
    'user_id', 'title', 'company', 'description', 'category',
    'status', 'is_anonymous', 'tracking_code',
    'incident_date', 'location', 'involved_persons',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(HintAttachment::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(HintComment::class);
    }

    public function statusLogs(): HasMany
    {
        return $this->hasMany(HintStatusLog::class);
    }
}
