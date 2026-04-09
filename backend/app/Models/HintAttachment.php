<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HintAttachment extends Model
{
    protected $fillable = [
        'hint_id', 'file_name', 'file_path', 'mime_type', 'file_size',
    ];

    public function hint(): BelongsTo
    {
        return $this->belongsTo(Hint::class);
    }
}
