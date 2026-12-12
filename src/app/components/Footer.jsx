
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pizza, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

export default function Footer() {
  const pathname = usePathname();

  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  // Dashboard has its own separate layout
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/")
  ) {
    return null;
  }

  return (
    <footer className="border-t border-orange-100 bg-[#211714] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">

        {/* Brand */}
        <div className="lg:col-span-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600">
              <Pizza className="h-6 w-6" />
            </span>

            <span className="text-2xl font-extrabold">
              Pizza<span className="text-orange-400">Hub</span>
            </span>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-orange-100/70">
            Discover local pizza restaurants, explore delicious menus,
            and enjoy a simpler way to order your favorite food.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="font-bold text-white">Explore</h3>

          <div className="mt-5 space-y-3 text-sm text-orange-100/70">
            <Link
              href="/"
              className="block transition hover:text-orange-400"
            >
              Home
            </Link>

            <Link
              href="/menu"
              className="block transition hover:text-orange-400"
            >
              Browse Menu
            </Link>

            <Link
              href="/sign-in"
              className="block transition hover:text-orange-400"
            >
              Sign In
            </Link>

            <Link
              href="/sign-up"
              className="block transition hover:text-orange-400"
            >
              Create Account
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-bold text-white">Contact & Support</h3>

          <p className="mt-5 text-sm leading-7 text-orange-100/70">
            For menu and order-related questions, check the restaurant
            information available on each menu item.
          </p>

          <Link
            href="/menu"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-orange-400 transition hover:text-orange-300"
          >
            Find a restaurant
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Add verified project contact and social URLs before deployment */}
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-orange-100/50 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {currentYear} PizzaHub. All rights reserved.
          </p>

          <p>Made for pizza lovers.</p>
        </div>
      </div>
    </footer>
  );
}
