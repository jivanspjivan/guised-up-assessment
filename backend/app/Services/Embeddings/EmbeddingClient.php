<?php

namespace App\Services\Embeddings;

use App\Exceptions\EmbeddingServiceException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Throwable;

class EmbeddingClient
{
    public function embed(string $text): EmbeddingResult
    {
        try {
            $response = Http::baseUrl((string) config('services.embedding.url'))
                ->acceptJson()
                ->timeout((int) config('services.embedding.timeout'))
                ->post('/embed', ['text' => $text])
                ->throw();

            $vector = $response->json('embedding');
            $model = $response->json('model');
            $expectedDimensions = (int) config('services.embedding.dimensions');

            if (! is_array($vector)
                || count($vector) !== $expectedDimensions
                || ! is_string($model)
                || $model === ''
                || count(array_filter($vector, fn (mixed $value): bool => ! is_numeric($value))) > 0) {
                throw new EmbeddingServiceException('The embedding service returned an invalid payload.');
            }

            return new EmbeddingResult(
                array_map(static fn (mixed $value): float => (float) $value, $vector),
                $model,
            );
        } catch (EmbeddingServiceException $exception) {
            throw $exception;
        } catch (ConnectionException|RequestException $exception) {
            throw new EmbeddingServiceException(
                'The embedding service request failed.',
                previous: $exception,
            );
        } catch (Throwable $exception) {
            throw new EmbeddingServiceException(
                'The embedding response could not be processed.',
                previous: $exception,
            );
        }
    }
}
