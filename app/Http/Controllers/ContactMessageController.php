<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'max:10000'],
        ]);

        $contactMessage = ContactMessage::create($data);

        return response()->json([
            'message' => 'Pesan berhasil dikirim.',
            'id' => $contactMessage->id,
        ], 201);
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => ContactMessage::query()
                ->latest()
                ->get(['id', 'name', 'email', 'subject', 'created_at', 'read_at']),
        ]);
    }

    public function show(ContactMessage $contactMessage): JsonResponse
    {
        if ($contactMessage->read_at === null) {
            $contactMessage->update(['read_at' => now()]);
        }

        return response()->json(['data' => $contactMessage->fresh()]);
    }

    public function destroy(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->delete();

        return response()->json(['message' => 'Pesan berhasil dihapus.']);
    }
}
