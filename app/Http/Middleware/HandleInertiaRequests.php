<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),

            'name' => config('app.name'),

            'quote' => [
                'message' => trim($message),
                'author' => trim($author),
            ],

            'auth' => [
                'user' => $request->user(),
            ],

            /*
             |--------------------------------------------------------------------------
             | Flash messages
             |--------------------------------------------------------------------------
             */
            'flash' => fn() => match (true) {
                $request->session()->has('success') => [
                    'id'      => uniqid(),
                    'type'    => 'success',
                    'message' => $request->session()->get('success'),
                ],
                $request->session()->has('error') => [
                    'id'      => uniqid(),
                    'type'    => 'error',
                    'message' => $request->session()->get('error'),
                ],
                default => null,
            },
            'generated_users' => fn() => $request->session()->get('generated_users'),

        ];
    }
}
