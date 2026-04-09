<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HintComment extends Model
{
    protected $fillable = [
        'hint_id', 'user_id', 'content', 'is_internal',
    ];

    protected $casts = [
        'is_internal' => 'boolean',
    ];

    public function hint(): BelongsTo
    {
        return $this->belongsTo(Hint::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
