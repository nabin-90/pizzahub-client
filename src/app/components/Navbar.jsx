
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
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
            <Pizza className="h-6 w-6" />
          </span>

          <span className="text-xl font-extrabold tracking-tight text-gray-900">
            Pizza<span className="text-red-600">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-gray-700 transition hover:text-red-600"
          >
            Home
          </Link>

          <Link
            href="/menu"
            className="text-sm font-medium text-gray-700 transition hover:text-red-600"
          >
            Browse Menu
          </Link>

          {!isPending && user && (
            <Link
              href="/dashboard"
              className="text-sm font-medium text-gray-700 transition hover:text-red-600"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-3 md:flex">

          {isPending && (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
          )}

          {/* Logged Out */}
          {!isPending && !user && (
            <>
              <Link
                href="/sign-in"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-orange-50"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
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
                className="flex items-center gap-2 rounded-xl border border-orange-100 bg-white px-3 py-2 transition hover:border-red-200 hover:bg-orange-50"
              >
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-red-100 text-sm font-bold text-red-700">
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

                <span className="max-w-28 truncate text-sm font-semibold text-gray-800">
                  {user.name?.split(" ")[0] || "User"}
                </span>

                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-orange-100 bg-white shadow-xl">

                  <div className="border-b border-orange-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {user.name || "User"}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      {user.email}
                    </p>

                    {role && (
                      <span className="mt-2 inline-flex rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold capitalize text-red-700">
                        {role}
                      </span>
                    )}
                  </div>

                  <div className="p-2">
                    

                    <Link
                      href="/dashboard/profile-settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition hover:bg-orange-50"
                    >
                      <UserRound className="h-4 w-4" />
                      Profile Settings
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loading}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {loading ? "Logging out..." : "Logout"}
                    </button>

                    {logoutError && (
                      <p className="px-3 py-2 text-xs text-red-600">
                        {logoutError}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-gray-700 hover:bg-orange-50 md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-orange-100 bg-white px-4 py-4 md:hidden">
          <div className="space-y-1">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50"
            >
              Home
            </Link>

            <Link
              href="/menu"
              onClick={closeMobileMenu}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50"
            >
              Browse Menu
            </Link>

            {isPending && (
              <div className="h-9 animate-pulse rounded-lg bg-gray-100" />
            )}

            {!isPending && user && (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50"
                >
                  Dashboard
                </Link>

                <Link
                  href="/dashboard/profile-settings"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-orange-50"
                >
                  Profile Settings
                </Link>

                <div className="my-3 border-t border-orange-100" />

                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                  <p className="mt-1 text-xs capitalize text-red-600">
                    {role}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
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
                  className="rounded-lg border border-orange-200 px-3 py-2.5 text-center text-sm font-semibold text-gray-700"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={closeMobileMenu}
                  className="rounded-lg bg-red-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {logoutError && (
              <p className="px-3 py-2 text-xs text-red-600">
                {logoutError}
              </p>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
