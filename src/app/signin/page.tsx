"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { signIn } from "next-auth/react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await signIn("credentials", {
      redirect: false,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      emailRef.current?.focus();
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
      <div className="w-full max-w-md rounded-xl bg-white/10 p-8">
        <h1 className="mb-6 text-center text-3xl font-bold">Sign In</h1>

        {error && (
          <p
            id="form-error"
            role="alert"
            className="mb-4 rounded-lg bg-red-500/20 p-3 text-center text-sm text-red-200"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              required
              autoComplete="email"
              aria-invalid={!!error}
              aria-describedby={error ? "form-error" : undefined}
              className="w-full rounded-lg bg-white/10 px-4 py-3 placeholder-white/50 outline-none focus:ring-2 focus:ring-[hsl(280,100%,70%)]"
            />
          </div>
          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                required
                autoComplete="current-password"
                aria-invalid={!!error}
                aria-describedby={error ? "form-error" : undefined}
                className="w-full rounded-lg bg-white/10 px-4 py-3 pr-16 placeholder-white/50 outline-none focus:ring-2 focus:ring-[hsl(280,100%,70%)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-white/50 hover:text-white/80"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="rounded-lg bg-[hsl(280,100%,70%)] px-4 py-3 font-semibold transition hover:bg-[hsl(280,100%,60%)] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-white/70">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-[hsl(280,100%,70%)] hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
