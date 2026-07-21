<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Pgvector\Laravel\PgvectorServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        if (config('database.default') === 'pgsql') {
            $this->app->register(PgvectorServiceProvider::class);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
