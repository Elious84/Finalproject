<?php

namespace App\Providers;

use App\Models\JebMessage;
use App\Models\JebStartup;
use App\Models\JebUser;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('manage-jeb', fn (JebUser $user) => $user->role === 'admin');

        Gate::define('write-startup', function (JebUser $user, ?JebStartup $startup = null): bool {
            if ($user->can('manage-jeb')) {
                return true;
            }
            if ($user->role !== 'founder') {
                return false;
            }

            // The route checks the role. Editing also requires local ownership.
            // An imported JEB founder ID is not a local user ID.
            return $startup === null || ($startup->getRawOriginal('raw_data') === null
                && in_array($user->id, array_column($startup->founders_data ?? [], 'id'), true));
        });

        Gate::define('access-thread', fn (JebUser $user, JebMessage $thread) =>
            in_array($user->id, [$thread->user1_id, $thread->user2_id], true));
    }
}
