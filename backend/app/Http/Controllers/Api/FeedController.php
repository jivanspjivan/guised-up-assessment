<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Feed\FeedRequest;
use App\Http\Resources\FeedPostResource;
use App\Services\Feed\PersonalizedFeed;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FeedController extends Controller
{
    public function index(
        FeedRequest $request,
        PersonalizedFeed $feed,
    ): AnonymousResourceCollection {
        $page = (int) ($request->validated('page') ?? 1);

        return FeedPostResource::collection(
            $feed->forUser($request->user(), $page),
        );
    }
}
