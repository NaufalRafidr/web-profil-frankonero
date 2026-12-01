<?php

namespace App\Http\Controllers;

use App\Services\AdminPassword;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminSettingsController extends Controller
{
    public function updatePassword(Request $request, AdminPassword $adminPassword): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'password.min' => 'Password baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password baru tidak cocok.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Periksa kembali data password.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();

        if (! $adminPassword->check($data['current_password'])) {
            return response()->json([
                'message' => 'Password saat ini tidak sesuai.',
                'errors' => ['current_password' => ['Password saat ini tidak sesuai.']],
            ], 422);
        }

        $adminPassword->update($data['password']);

        return response()->json(['message' => 'Password dashboard berhasil diperbarui.']);
    }
}
