"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

const getSafeCallbackURL = () => {
  const requestedURL = new URLSearchParams(window.location.search).get(
    "callbackURL",
  );

  if (!requestedURL) return null;

  try {
    const callback = new URL(requestedURL, window.location.origin);

    // Allow only same-origin redirects
    if (callback.origin !== window.location.origin) {
      return null;
    }

    return `${callback.pathname}${callback.search}${callback.hash}`;
  } catch {
    return null;
  }
};

export default function SignInPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const callbackURL = getSafeCallbackURL() || "/dashboard";
    setError("");
    setLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: true,
        callbackURL,
      });

      if (authError) {
        setError(authError.message || "Login failed.");
        return;
      }

      router.replace(callbackURL);
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    const callbackURL = getSafeCallbackURL() || "/dashboard";

    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });

      if (authError) {
        setError(authError.message || "Google login failed.");
      }
    } catch (err) {
      setError(err.message || "Google login failed.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-latte bg-parchment shadow-xl md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between bg-espresso p-9 text-cream md:flex">
          <div>
            <span className="block h-[3px] w-12 bg-saffron" />
            <p className="mt-6 font-display text-4xl font-bold leading-tight">
              Welcome back
              <br />
              <span className="italic text-saffron">to the table.</span>
            </p>
          </div>
          <p className="text-sm leading-7 text-cream/70">
            Sign in to continue to PizzaHub — your orders, menus, and
            favorite local pizzerias are waiting.
          </p>
        </aside>

        <div className="p-6 sm:p-10">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-burnt-dark">
            PizzaHub
          </p>

          <h1 className="mt-3 text-3xl font-bold text-espresso">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-muted">
            Sign in to continue to PizzaHub.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-cocoa"
            >
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-latte-deep bg-cream px-4 py-3 text-espresso outline-none transition focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-cocoa"
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-latte-deep bg-cream px-4 py-3 text-espresso outline-none transition focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-tomato-soft px-3 py-2 text-sm text-tomato-dark">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-tomato px-4 py-3 font-semibold text-white transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-latte" />
          <span className="text-xs text-muted-light">OR</span>
          <div className="h-px flex-1 bg-latte" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full rounded-lg border border-latte-deep px-4 py-3 font-medium text-cocoa transition hover:bg-cream"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-cocoa">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-tomato hover:text-tomato-dark"
          >
            Create Account
          </Link>
        </p>
        </div>
      </div>
    </main>
  );
}
