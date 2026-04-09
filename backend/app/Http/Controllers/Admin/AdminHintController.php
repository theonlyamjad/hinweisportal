<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Hint;
use App\Models\HintStatusLog;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminHintController extends Controller
{
public function index(Request $request): JsonResponse
{
    $hints = Hint::with('user')
        ->when($request->status, fn($q) => $q->where('status', $request->status))
        ->when($request->category, fn($q) => $q->where('category', $request->category))
        ->latest()
        ->paginate(20);
    $hints->getCollection()->transform(function ($hint) {
        if ($hint->user) {
            $hint->user->name  = $hint->is_anonymous ? 'Anonym' : 'Hinweisgeber #' . $hint->user_id;
            $hint->user->email = '***@***.***';
        }
        return $hint;
    });

    return response()->json($hints);
}

    public function show(Hint $hint): JsonResponse
    {
        $hint->load(['attachments', 'comments.user', 'statusLogs.changedBy']);
        if ($hint->user) {
            $hint->user->name  = $hint->is_anonymous ? 'Anonym' : 'Hinweisgeber #' . $hint->user_id;
            $hint->user->email = '***@***.***';
        }

        return response()->json($hint);
    }

    public function updateStatus(Request $request, Hint $hint): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,in_review,ruckfrage,resolved,rejected',
            'note'   => 'nullable|string',
        ]);

        HintStatusLog::create([
            'hint_id'    => $hint->id,
            'changed_by' => $request->user()->id,
            'old_status' => $hint->status,
            'new_status' => $validated['status'],
            'note'       => $validated['note'] ?? null,
        ]);

        $hint->update(['status' => $validated['status']]);

        $statusLabels = [
            'pending'    => 'Ausstehend',
            'in_review'  => 'In Bearbeitung',
            'ruckfrage'  => 'Rückfrage',
            'resolved'   => 'Gelöst',
            'rejected'   => 'Abgelehnt',
        ];

        if ($hint->user_id) {
            Notification::create([
                'user_id'         => $hint->user_id,
                'title'           => 'Statusänderung Ihres Hinweises',
                'message'         => "Der Status Ihres Hinweises \"{$hint->title}\" wurde auf \"{$statusLabels[$validated['status']]}\" aktualisiert.",
                'type'            => 'status_change',
                'notifiable_id'   => $hint->id,
                'notifiable_type' => Hint::class,
            ]);
        }

        return response()->json($hint);
    }

    public function addComment(Request $request, Hint $hint): JsonResponse
    {
        $validated = $request->validate([
            'content'     => 'required|string',
            'is_internal' => 'boolean',
        ]);

        $comment = $hint->comments()->create([
            'content'     => $validated['content'],
            'is_internal' => $validated['is_internal'] ?? true,
            'user_id'     => $request->user()->id,
        ]);

        return response()->json($comment, 201);
    }
    public function revealIdentity(Hint $hint): JsonResponse
    {
        if ($hint->is_anonymous) {
            return response()->json(['message' => 'Dieser Hinweis wurde anonym eingereicht.'], 403);
        }

        $hint->load('user');

        return response()->json([
            'name'  => $hint->user?->name,
            'email' => $hint->user?->email,
        ]);
    }
}

