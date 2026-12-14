
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  ChevronDown,
  UserRound,
  Pizza,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const router = useRouter();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Better Auth session
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role =
    typeof user?.role === "string"
      ? user.role.toLowerCase()
      : "";

  // Logout
  const handleLogout = async () => {
    setLoading(true);
    setLogoutError("");

    try {
      const { error } = await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            setProfileOpen(false);
            setMobileOpen(false);
            router.replace("/");
            router.refresh();
          },
        },
      });

      if (error) {
        setLogoutError(error.message || "Logout failed.");
      }
    } catch (error) {
      console.error("Logout failed:", error);
      setLogoutError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-latte bg-cream/95 shadow-[0_1px_0_0_var(--color-saffron)] backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-espresso text-saffron">
            <Pizza className="h-6 w-6" />
          </span>

          <span className="leading-none">
            <span className="block font-display text-[22px] font-bold tracking-tight text-espresso">
              Pizza<span className="italic text-tomato">Hub</span>
            </span>
            <span className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.24em] text-muted sm:block">
              Modern Artisan Pizzeria
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1.5 md:flex">
          <Link
            href="/"
            className="rounded-full px-4 py-2 text-sm font-semibold text-cocoa transition hover:bg-burnt-soft hover:text-tomato"
          >
            Home
          </Link>

          <Link
            href="/menu"
            className="rounded-full px-4 py-2 text-sm font-semibold text-cocoa transition hover:bg-burnt-soft hover:text-tomato"
          >
            Browse Menu
          </Link>

          {!isPending && user && (
            <Link
              href="/dashboard"
              className="rounded-full px-4 py-2 text-sm font-semibold text-cocoa transition hover:bg-burnt-soft hover:text-tomato"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          {isPending && (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-latte" />
          )}

          {/* Logged Out */}
          {!isPending && !user && (
            <>
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2 text-sm font-semibold text-cocoa transition hover:bg-burnt-soft hover:text-tomato"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                className="rounded-full bg-tomato px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-tomato-dark"
              >
                Sign Up
              </Link>
            </>
          )}

          {/* Logged In */}
          {!isPending && user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl border border-latte bg-parchment px-3 py-2 transition hover:border-tomato-line hover:bg-burnt-soft"
              >
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-tomato-mist text-sm font-bold text-tomato-dark">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user.name?.charAt(0).toUpperCase() || "U"
                  )}
                </span>

                <span className="max-w-28 truncate text-sm font-semibold text-espresso">
                  {user.name?.split(" ")[0] || "User"}
                </span>

                <ChevronDown className="h-4 w-4 text-muted" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-latte bg-parchment shadow-xl">

                  <div className="border-b border-latte px-4 py-3">
                    <p className="truncate text-sm font-bold text-espresso">
                      {user.name || "User"}
                    </p>

                    <p className="mt-1 truncate text-xs text-muted">
                      {user.email}
                    </p>

                    {role && (
                      <span className="mt-2 inline-flex rounded-full bg-burnt-soft px-2.5 py-1 text-xs font-semibold capitalize text-tomato-dark">
                        {role}
                      </span>
                    )}
                  </div>

                  <div className="p-2">
                    

                    <Link
                      href="/dashboard/profile-settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-cocoa transition hover:bg-burnt-soft"
                    >
                      <UserRound className="h-4 w-4" />
                      Profile Settings
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loading}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-tomato transition hover:bg-tomato-soft disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {loading ? "Logging out..." : "Logout"}
                    </button>

                    {logoutError && (
                      <p className="px-3 py-2 text-xs text-tomato">
                        {logoutError}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Theme Toggle + Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-cocoa hover:bg-burnt-soft"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-latte bg-parchment px-4 py-4 md:hidden">
          <div className="space-y-1">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-cocoa hover:bg-burnt-soft"
            >
              Home
            </Link>

            <Link
              href="/menu"
              onClick={closeMobileMenu}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-cocoa hover:bg-burnt-soft"
            >
              Browse Menu
            </Link>

            {isPending && (
              <div className="h-9 animate-pulse rounded-lg bg-sand" />
            )}

            {!isPending && user && (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-cocoa hover:bg-burnt-soft"
                >
                  Dashboard
                </Link>

                <Link
                  href="/dashboard/profile-settings"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-cocoa hover:bg-burnt-soft"
                >
                  Profile Settings
                </Link>

                <div className="my-3 border-t border-latte" />

                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-espresso">
                    {user.name}
                  </p>
                  <p className="text-xs text-muted">{user.email}</p>
                  <p className="mt-1 text-xs capitalize text-tomato">
                    {role}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-tomato hover:bg-tomato-soft disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  {loading ? "Logging out..." : "Logout"}
                </button>
              </>
            )}

            {!isPending && !user && (
              <div className="grid grid-cols-2 gap-2 pt-3">
                <Link
                  href="/sign-in"
                  onClick={closeMobileMenu}
                  className="rounded-lg border border-latte-deep px-3 py-2.5 text-center text-sm font-semibold text-cocoa"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={closeMobileMenu}
                  className="rounded-lg bg-tomato px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {logoutError && (
              <p className="px-3 py-2 text-xs text-tomato">
                {logoutError}
              </p>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
