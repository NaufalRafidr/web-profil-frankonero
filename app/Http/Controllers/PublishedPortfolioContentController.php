<?php

namespace App\Http\Controllers;

use App\Services\PortfolioContent;
use Illuminate\Http\JsonResponse;

class PublishedPortfolioContentController extends Controller
{
    public function __invoke(PortfolioContent $portfolioContent): JsonResponse
    {
        return response()
            ->json(['content' => $portfolioContent->published()])
            ->header('Cache-Control', 'no-store');
    }
}
