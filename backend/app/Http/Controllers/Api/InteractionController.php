<?php

namespace App\Http\Controllers\Api;

use App\Enums\InteractionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Interactions\StoreInteractionRequest;
use App\Http\Resources\InteractionResource;
use Illuminate\Http\JsonResponse;

class InteractionController extends Controller
{
    public function store(StoreInteractionRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $type = InteractionType::from($validated['type']);
        $interactions = $request->user()->interactions();

        if ($type === InteractionType::Reaction) {
            $interaction = $interactions->firstOrCreate([
                'post_id' => $validated['post_id'],
                'type' => $type,
            ]);
        } else {
            $interaction = $interactions->create([
                'post_id' => $validated['post_id'],
                'type' => $type,
            ]);
        }

        return (new InteractionResource($interaction))
            ->response()
            ->setStatusCode($interaction->wasRecentlyCreated ? 201 : 200);
    }
}
