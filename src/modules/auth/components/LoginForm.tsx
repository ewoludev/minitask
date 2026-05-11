"use client";

import { useActionState } from "react";
import { login, type LoginResult } from "@/modules/auth/actions/login";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";

const initialState: LoginResult = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        autoComplete="email"
        required
      />
      <Input
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="••••••••"
        autoComplete="current-password"
        required
      />
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.error}
        </p>
      )}
      <Button type="submit" loading={pending} className="mt-2">
        Sign in
      </Button>
    </form>
  );
}
