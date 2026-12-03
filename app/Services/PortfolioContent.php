<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use JsonException;

class PortfolioContent
{
    private const int CONTENT_ID = 1;

    /** @return array<string, mixed>|null */
    public function draft(): ?array
    {
        return $this->decode(
            DB::table('portfolio_contents')
                ->where('id', self::CONTENT_ID)
                ->value('draft_content')
        );
    }

    /** @return array<string, mixed>|null */
    public function published(): ?array
    {
        return $this->decode(
            DB::table('portfolio_contents')
                ->where('id', self::CONTENT_ID)
                ->value('published_content')
        );
    }

    /**
     * @param  array<string, mixed>  $draftContent
     * @param  array<string, mixed>|null  $publishedContent
     */
    public function update(array $draftContent, ?array $publishedContent = null): void
    {
        $now = now();
        $values = [
            'draft_content' => json_encode($draftContent, JSON_THROW_ON_ERROR),
            'updated_at' => $now,
        ];

        if ($publishedContent !== null) {
            $values['published_content'] = json_encode($publishedContent, JSON_THROW_ON_ERROR);
        }

        DB::table('portfolio_contents')->updateOrInsert(
            ['id' => self::CONTENT_ID],
            fn (bool $exists): array => $exists
                ? $values
                : [
                    ...$values,
                    'published_content' => $values['published_content'] ?? json_encode($draftContent, JSON_THROW_ON_ERROR),
                    'created_at' => $now,
                ],
        );
    }

    /** @return array<string, mixed>|null */
    private function decode(mixed $content): ?array
    {
        if (! is_string($content) || $content === '') {
            return null;
        }

        try {
            $decodedContent = json_decode($content, true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return null;
        }

        return is_array($decodedContent) ? $decodedContent : null;
    }
}
