<?php

namespace App\Http\Requests\Interactions;

use App\Enums\InteractionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInteractionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'post_id' => ['bail', 'required', 'integer', 'exists:posts,id'],
            'type' => ['bail', 'required', Rule::enum(InteractionType::class)],
        ];
    }
}
