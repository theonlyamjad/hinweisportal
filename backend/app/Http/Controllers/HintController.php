<?php

namespace App\Http\Controllers;

use App\Models\Hint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class HintController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $hints = Hint::where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($hints);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'            => 'required|string|max:255',
            'company'          => 'nullable|string|max:255',
            'description'      => 'required|string',
            'category'         => 'required|in:corruption,fraud,harassment,safety_violation,data_breach,other',
            'is_anonymous'     => 'boolean',
            'incident_date'    => 'nullable|date',
            'location'         => 'nullable|string|max:255',
            'involved_persons' => 'nullable|string',
            'attachments'      => 'nullable|array|max:5',
            'attachments.*'    => 'file|max:10240|mimes:pdf,jpg,jpeg,png,doc,docx',
        ]);

        $isAnonymous = $validated['is_anonymous'] ?? false;
        $anonymousCredentials = null;

        if ($isAnonymous) {
            $randomUsername = 'anon_' . strtolower(Str::random(8));
            $randomPassword = Str::random(12);

            $dummyUser = \App\Models\User::create([
                'name'         => 'Anonym',
                'email'        => $randomUsername . '@hinweisportal.internal',
                'password'     => \Illuminate\Support\Facades\Hash::make($randomPassword),
                'role'         => 'reporter',
                'is_anonymous' => true,
            ]);

            $userId = $dummyUser->id;
            $anonymousCredentials = [
                'email'    => $dummyUser->email,
                'password' => $randomPassword,
            ];
        } else {
            $userId = $request->user()->id;
        }

        $hint = Hint::create([
            'title'            => $validated['title'],
            'company'          => $validated['company'] ?? null,
            'description'      => $validated['description'],
            'category'         => $validated['category'],
            'is_anonymous'     => $isAnonymous,
            'user_id'          => $userId,
            'tracking_code'    => strtoupper(Str::random(10)),
            'incident_date'    => $validated['incident_date'] ?? null,
            'location'         => $validated['location'] ?? null,
            'involved_persons' => $validated['involved_persons'] ?? null,
        ]);

        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('attachments', 'public');
                $hint->attachments()->create([
                    'file_name' => $file->getClientOriginalName(),
                    'file_path' => $path,
                    'mime_type' => $file->getMimeType(),
                    'file_size' => $file->getSize(),
                ]);
            }
        }

        return response()->json([
            'hint'                  => $hint,
            'tracking_code'         => $hint->tracking_code,
            'anonymous_credentials' => $anonymousCredentials,
        ], 201);
    }

    public function show(Request $request, Hint $hint): JsonResponse
    {
        if ($hint->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return response()->json($hint->load(['attachments', 'comments' => function ($q) {
            $q->where('is_internal', false);
        }]));
    }

    public function track(string $tracking_code): JsonResponse
    {
        $hint = Hint::where('tracking_code', $tracking_code)
            ->select('id', 'title', 'status', 'category', 'tracking_code', 'created_at')
            ->firstOrFail();

        return response()->json($hint);
    }
    
    public function addComment(Request $request, Hint $hint): JsonResponse
    {
        if ($hint->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }
        $validated = $request->validate([
            'content' => 'required|string',
        ]);
        $comment = $hint->comments()->create([
            'content'     => $validated['content'],
            'is_internal' => false,
            'user_id'     => $request->user()->id,
        ]);

        return response()->json($comment, 201);
    }
}
