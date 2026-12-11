<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Schedule JEB data sync every 24 hours at 2 AM
Schedule::command('jeb:sync')->dailyAt('02:00')->withoutOverlapping();
