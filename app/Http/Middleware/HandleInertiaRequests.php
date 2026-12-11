<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;
use App\Http\Resources\UserResource;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user()
                    ? new UserResource($request->user())
                    : null,
            ],
            'ziggy' => fn() => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'flash' => fn() => match (true) {
                $request->session()->has('success') => [
                    'id'      => uniqid(),
                    'type'    => 'success',
                    'message' => $request->session()->get('success'),
                ],
                $request->session()->has('message') => [
                    'id'      => uniqid(),
                    'type'    => 'success',
                    'message' => $request->session()->get('message'),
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
