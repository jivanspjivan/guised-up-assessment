<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Search\SearchRequest;
use App\Http\Resources\SearchResultResource;
use App\Services\Embeddings\EmbeddingClient;
use App\Services\Search\SemanticPostSearch;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SearchController extends Controller
{
    public function index(
        SearchRequest $request,
        EmbeddingClient $embeddingClient,
        SemanticPostSearch $search,
    ): AnonymousResourceCollection {
        $embedding = $embeddingClient->embed($request->validated('q'));

        return SearchResultResource::collection(
            $search->search($embedding->vector),
        );
    }
}
