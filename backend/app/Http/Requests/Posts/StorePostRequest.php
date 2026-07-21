<?php

namespace App\Http\Requests\Posts;

use Illuminate\Foundation\Http\FormRequest;

class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'text' => ['bail', 'required', 'string', 'min:1', 'max:5000'],
            'image_url' => ['bail', 'nullable', 'url:http,https', 'max:2048'],
        ];
    }
}
