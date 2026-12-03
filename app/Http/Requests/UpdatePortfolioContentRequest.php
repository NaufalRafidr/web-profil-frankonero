<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePortfolioContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $allowedKeys = 'site,owner,journey,projects,futurePlans,gallery,companies,contact,sectionHeadings';

        return [
            'content' => ['required', 'array:'.$allowedKeys],
            'published_content' => ['sometimes', 'array:'.$allowedKeys],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'content.required' => 'Konten dashboard wajib dikirim.',
            'content.array' => 'Struktur konten dashboard tidak valid.',
            'published_content.array' => 'Struktur konten publik tidak valid.',
        ];
    }
}
