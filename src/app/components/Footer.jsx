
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
    <footer className="border-t-[3px] border-saffron bg-espresso text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">

        {/* Brand */}
        <div className="lg:col-span-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-saffron text-espresso">
              <Pizza className="h-6 w-6" />
            </span>

            <span className="leading-none">
              <span className="block font-display text-2xl font-bold">
                Pizza<span className="italic text-saffron">Hub</span>
              </span>
              <span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[0.24em] text-cream/60">
                Modern Artisan Pizzeria
              </span>
            </span>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-cream/70">
            Discover local pizza restaurants, explore delicious menus,
            and enjoy a simpler way to order your favorite food.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Explore</h3>

          <div className="mt-5 space-y-3 text-sm text-cream/70">
            <Link
              href="/"
              className="block transition hover:text-saffron"
            >
              Home
            </Link>

            <Link
              href="/menu"
              className="block transition hover:text-saffron"
            >
              Browse Menu
            </Link>

            <Link
              href="/sign-in"
              className="block transition hover:text-saffron"
            >
              Sign In
            </Link>

            <Link
              href="/sign-up"
              className="block transition hover:text-saffron"
            >
              Create Account
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Contact & Support</h3>

          <p className="mt-5 text-sm leading-7 text-cream/70">
            For menu and order-related questions, check the restaurant
            information available on each menu item.
          </p>

          <Link
            href="/menu"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-saffron transition hover:text-saffron-mist"
          >
            Find a restaurant
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          {/* Add verified project contact and social URLs before deployment */}
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-cream/50 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {currentYear} PizzaHub. All rights reserved.
          </p>

          <p className="font-display italic text-cream/60">Made for pizza lovers.</p>
        </div>
      </div>
    </footer>
  );
}
