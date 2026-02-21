"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useRef, useState } from "react";
import { signUp, type SignUpState } from "~/server/auth/actions";

export default function SignUpPage() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, pending] = useActionState(
    async (prevState: SignUpState, formData: FormData) => {
      const password = formData.get("password") as string;
      const confirmPassword = formData.get("confirmPassword") as string;

      if (password !== confirmPassword) {
        setFieldErrors((prev) => ({
          ...prev,
          confirmPassword: "Passwords do not match",
        }));
        return { error: "Passwords do not match" };
      }

      setFieldErrors({});
      const result = await signUp(prevState, formData);
      if (result.success) {
        router.push("/signin");
      }
      if (result.error) {
        nameRef.current?.focus();
      }
      return result;
    },
    {} as SignUpState,
  );

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    let error = "";

    switch (name) {
      case "name":
        if (!value.trim()) error = "Name is required";
        break;
      case "email":
        if (value && !value.includes("@")) error = "Invalid email address";
        break;
      case "password":
        if (value && value.length < 8)
          error = "Password must be at least 8 characters";
        break;
      case "confirmPassword": {
        const password = formRef.current
          ? (new FormData(formRef.current).get("password") as string)
          : "";
        if (value && value !== password) error = "Passwords do not match";
        break;
      }
    }

    setFieldErrors((prev) => ({ ...prev, [name]: error }));
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
      <div className="w-full max-w-md rounded-xl bg-white/10 p-8">
        <h1 className="mb-6 text-center text-3xl font-bold">Sign Up</h1>

        {state.error && !fieldErrors.confirmPassword && (
          <p
            id="form-error"
            role="alert"
            className="mb-4 rounded-lg bg-red-500/20 p-3 text-center text-sm text-red-200"
          >
            {state.error}
          </p>
        )}

        <form ref={formRef} action={formAction} className="flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="sr-only">
              Name
            </label>
            <input
              ref={nameRef}
              id="name"
              name="name"
              type="text"
              placeholder="Name"
              required
              autoComplete="name"
              onBlur={handleBlur}
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              className="w-full rounded-lg bg-white/10 px-4 py-3 placeholder-white/50 outline-none focus:ring-2 focus:ring-[hsl(280,100%,70%)]"
            />
            {fieldErrors.name && (
              <p id="name-error" className="mt-1 text-sm text-red-300">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              required
              autoComplete="email"
              onBlur={handleBlur}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className="w-full rounded-lg bg-white/10 px-4 py-3 placeholder-white/50 outline-none focus:ring-2 focus:ring-[hsl(280,100%,70%)]"
            />
            {fieldErrors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-300">
                {fieldErrors.email}
              </p>
            )}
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
                placeholder="Password (min 8 characters)"
                required
                minLength={8}
                autoComplete="new-password"
                onBlur={handleBlur}
                aria-invalid={!!fieldErrors.password}
                aria-describedby={
                  fieldErrors.password ? "password-error" : undefined
                }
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
            {fieldErrors.password && (
              <p id="password-error" className="mt-1 text-sm text-red-300">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="sr-only">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm password"
              required
              minLength={8}
              autoComplete="new-password"
              onBlur={handleBlur}
              aria-invalid={!!fieldErrors.confirmPassword}
              aria-describedby={
                fieldErrors.confirmPassword ? "confirm-error" : undefined
              }
              className="w-full rounded-lg bg-white/10 px-4 py-3 placeholder-white/50 outline-none focus:ring-2 focus:ring-[hsl(280,100%,70%)]"
            />
            {fieldErrors.confirmPassword && (
              <p id="confirm-error" className="mt-1 text-sm text-red-300">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className="rounded-lg bg-[hsl(280,100%,70%)] px-4 py-3 font-semibold transition hover:bg-[hsl(280,100%,60%)] disabled:opacity-50"
          >
            {pending ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-white/70">
          Already have an account?{" "}
          <Link
            href="/signin"
            className="text-[hsl(280,100%,70%)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
