"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="glass w-full max-w-sm p-7">
      <h1 className="text-2xl font-semibold tracking-tight">Packing</h1>
      <label htmlFor="password" className="mt-6 block text-sm text-white/75">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        aria-describedby={error ? "login-error" : undefined}
        className="field mt-2 w-full px-4"
      />
      {error && (
        <p id="login-error" role="alert" className="mt-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="primary mt-5 w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
