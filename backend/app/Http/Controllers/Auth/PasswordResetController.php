<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Throwable;

class PasswordResetController extends Controller
{
    private const SENT_MESSAGE = 'If an account matches, a password reset link has been sent to its email address.';

    public function sendLink(Request $request): JsonResponse
    {
        $request->merge(['login' => trim((string) $request->input('login'))]);
        $validated = $request->validate(['login' => ['required', 'string', 'max:255']]);

        $field = str_contains($validated['login'], '@') ? 'email' : 'phone';
        $identifier = $field === 'email' ? Str::lower($validated['login']) : $validated['login'];
        $user = User::where($field, $identifier)->first();

        // The response never reveals whether an account exists or has an email on file.
        if ($user && $user->is_active && $user->email) {
            try {
                Password::sendResetLink(['email' => $user->email]);
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return response()->json(['message' => self::SENT_MESSAGE]);
    }

    public function reset(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        $status = Password::reset(
            ['email' => Str::lower($validated['email']), 'token' => $validated['token'], 'password' => $validated['password'], 'password_confirmation' => $request->input('password_confirmation')],
            function (User $user, string $password) {
                $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
                $user->tokens()->delete();
                if (config('session.driver') === 'database') {
                    DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
                }
                event(new PasswordReset($user));
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json(['message' => 'This reset link is invalid or has expired. Please request a new one.'], 422);
        }

        return response()->json(['message' => 'Your password has been reset. You can now sign in.']);
    }
}
