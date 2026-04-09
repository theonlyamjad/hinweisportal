<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HintStatusLog extends Model
{
    protected $fillable = [
        'hint_id', 'changed_by', 'old_status', 'new_status', 'note',
    ];

    public function hint(): BelongsTo
    {
        return $this->belongsTo(Hint::class);
    }

    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
