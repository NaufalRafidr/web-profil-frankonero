<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdatePortfolioContentRequest;
use App\Services\PortfolioContent;
use Illuminate\Http\JsonResponse;

class AdminPortfolioContentController extends Controller
{
    public function show(PortfolioContent $portfolioContent): JsonResponse
    {
        return response()
            ->json([
                'content' => $portfolioContent->draft(),
                'published_content' => $portfolioContent->published(),
            ])
            ->header('Cache-Control', 'no-store');
    }

    public function update(
        UpdatePortfolioContentRequest $request,
        PortfolioContent $portfolioContent,
    ): JsonResponse {
        $data = $request->validated();

        $portfolioContent->update(
            $data['content'],
            $data['published_content'] ?? null,
        );

        return response()->json([
            'message' => 'Konten dashboard berhasil disimpan ke server.',
            'content' => $portfolioContent->draft(),
            'published_content' => $portfolioContent->published(),
        ]);
    }
}
