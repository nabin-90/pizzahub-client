"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    image: "",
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
    setError("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password)
    ) {
      setError(
        "Password must contain at least one uppercase and one lowercase letter."
      );
      return;
    }

    setLoading(true);

    try {
      const { error: authError } = await authClient.signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        image: formData.image.trim() || undefined,
        callbackURL: "/",
      });

      if (authError) {
        setError(authError.message || "Registration failed.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError("");

    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (authError) {
        setError(authError.message || "Google sign-up failed.");
      }
    } catch (err) {
      setError(err.message || "Google sign-up failed.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-latte bg-parchment shadow-xl md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between bg-espresso p-9 text-cream md:flex">
          <div>
            <span className="block h-[3px] w-12 bg-saffron" />
            <p className="mt-6 font-display text-4xl font-bold leading-tight">
              Join the
              <br />
              <span className="italic text-saffron">artisan table.</span>
            </p>
          </div>
          <p className="text-sm leading-7 text-cream/70">
            Join PizzaHub and enjoy delicious food from local pizzerias —
            as a customer, or as a vendor sharing your own menu.
          </p>
        </aside>

        <div className="p-6 sm:p-10">
        <div className="mb-7">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-burnt-dark">
            PizzaHub
          </p>

          <h1 className="mt-3 text-3xl font-bold text-espresso">
            Create your account
          </h1>

          <p className="mt-2 text-sm text-muted">
            Join PizzaHub and enjoy delicious food.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-sm font-medium text-cocoa"
            >
              Full Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              autoComplete="name"
              className="w-full rounded-lg border border-latte-deep bg-cream px-4 py-3 text-espresso outline-none transition focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
            />
          </div>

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
              placeholder="At least 6 characters"
              minLength={6}
              required
              autoComplete="new-password"
              className="w-full rounded-lg border border-latte-deep bg-cream px-4 py-3 text-espresso outline-none transition focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
            />

            <p className="mt-1 text-xs text-muted">
              Include at least one uppercase and one lowercase letter.
            </p>
          </div>

          <div>
            <label
              htmlFor="role"
              className="mb-1.5 block text-sm font-medium text-cocoa"
            >
              Register As
            </label>

            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full rounded-lg border border-latte-deep bg-parchment px-4 py-3 text-espresso outline-none focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
            >
              <option value="customer">Customer</option>
              <option value="vendor">Vendor</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="image"
              className="mb-1.5 block text-sm font-medium text-cocoa"
            >
              Profile Image URL (Optional)
            </label>

            <input
              id="image"
              name="image"
              type="url"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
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
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-latte" />
          <span className="text-xs text-muted-light">OR</span>
          <div className="h-px flex-1 bg-latte" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          className="w-full rounded-lg border border-latte-deep px-4 py-3 font-medium text-cocoa transition hover:bg-cream"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-cocoa">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-tomato hover:text-tomato-dark"
          >
            Sign in
          </Link>
        </p>
        </div>
      </div>
    </main>
  );
}