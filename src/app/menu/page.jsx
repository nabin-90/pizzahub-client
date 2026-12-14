"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Store,
  ArrowRight,
  Pizza,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85";

const categories = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return `৳${amount.toLocaleString("en-BD")}`;
};

function MenuCard({ item, index, onViewDetails, sessionPending }) {
  const image = item.images?.[0] || FALLBACK_IMAGE;

  const vendorName =
    item.vendor?.businessName || item.vendor?.name || "Local restaurant";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.06 }}
      className="group overflow-hidden rounded-xl border border-latte bg-parchment shadow-sm transition hover:-translate-y-1 hover:border-tomato-line hover:shadow-xl hover:shadow-tomato-mist/60"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-burnt-soft">
        <img
          src={image}
          alt={item.itemName || "Pizza"}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {item.vendor?.subscriptionPlan === "premium" && (
          <span className="absolute left-4 top-4 rounded-full bg-saffron px-3 py-1 text-xs font-bold text-espresso shadow">
            Premium Vendor
          </span>
        )}

        <span className="absolute bottom-4 right-4 rounded-md bg-espresso px-3 py-1.5 text-sm font-bold text-cream shadow">
          {formatPrice(item.price)}
        </span>
      </div>

      {/* Information */}
      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-tomato">
          {item.category || "Pizza"}
        </p>

        <h2 className="mt-2 line-clamp-1 font-display text-[1.4rem] font-bold leading-snug text-espresso">
          {item.itemName || "Delicious Pizza"}
        </h2>

        <div className="mt-4 space-y-2 text-sm text-muted">
          <p className="flex items-center gap-2">
            <Store className="h-4 w-4 shrink-0 text-burnt" />
            <span className="truncate">{vendorName}</span>
          </p>

          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-burnt" />
            <span className="truncate">
              {item.location || "Location not provided"}
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={sessionPending}
          onClick={() => onViewDetails(item._id || item.id)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-tomato-line px-4 py-3 text-sm font-bold text-tomato transition hover:border-tomato hover:bg-tomato hover:text-white disabled:cursor-wait disabled:opacity-50"
        >
          {sessionPending ? "Please wait..." : "View Details"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.article>
  );
}

function MenuSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-latte bg-parchment"
        >
          <div className="h-56 animate-pulse bg-latte" />

          <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 animate-pulse rounded bg-latte" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-latte" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-latte" />
            <div className="h-10 animate-pulse rounded-xl bg-latte" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BrowseMenuPage() {
  const router = useRouter();

  const { data: session, isPending: sessionPending } = authClient.useSession();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");

  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalItems: 0,
    totalPages: 0,
    limit: 12,
  });

  // Read category from Home Page category links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const categoryFromUrl = params.get("category");

    if (categoryFromUrl && categories.includes(categoryFromUrl)) {
      setCategory(categoryFromUrl);
    }
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Debounce location filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(location.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [location]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedLocation, category, sort]);

  // Fetch menu items
  useEffect(() => {
    const controller = new AbortController();

    const loadMenuItems = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "12",
          sort,
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (category) {
          params.set("category", category);
        }

        if (debouncedLocation) {
          params.set("location", debouncedLocation);
        }

        const response = await fetch(`${API_URL}/menu?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load menu items.");
        }

        setItems(Array.isArray(result.items) ? result.items : []);

        setPagination(
          result.pagination || {
            currentPage: 1,
            totalItems: 0,
            totalPages: 0,
            limit: 12,
          },
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Menu loading error:", err);
          setError(err.message || "Unable to load menu items.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadMenuItems();

    return () => controller.abort();
  }, [page, sort, category, debouncedSearch, debouncedLocation, retry]);

  // Open details only for logged-in users
  const handleViewDetails = (itemId) => {
    if (sessionPending) return;

    if (!session?.user) {
      const callbackURL = `/menu/${itemId}`;

      router.push(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`);

      return;
    }

    router.push(`/menu/${itemId}`);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setLocation("");
    setSort("newest");
    setPage(1);
  };

  const hasFilters =
    search.trim() || category || location.trim() || sort !== "newest";

  return (
    <main className="min-h-screen bg-cream">
      {/* Page Header */}
      <section className="border-b-[3px] border-saffron bg-espresso">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-saffron">
              <Pizza className="h-4 w-4" />
              Discover your flavor
            </span>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-cream sm:text-5xl">
              Explore Our
              <span className="italic text-saffron"> Pizza Menu</span>
            </h1>

            <p className="mt-4 leading-8 text-cream/70">
              Find your favorite pizzas from local restaurants. Search by name,
              explore categories, and discover delicious options around you.
            </p>
          </div>
        </div>
      </section>

      {/* Filters and Results */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Search and Filters */}
        <div className="rounded-xl border border-latte border-t-[3px] border-t-saffron bg-parchment p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-tomato" />

            <h2 className="text-xl font-bold text-espresso">Find Your Perfect Pizza</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div>
              <label
                htmlFor="menu-search"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Search by name
              </label>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-light" />

                <input
                  id="menu-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search pizzas..."
                  className="w-full rounded-lg border border-latte bg-cream py-3 pl-10 pr-4 text-sm text-espresso outline-none transition placeholder:text-muted-light focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category-filter"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Category
              </label>

              <select
                id="category-filter"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-xl border border-latte bg-parchment px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
              >
                <option value="">All Categories</option>

                {categories.map((itemCategory) => (
                  <option key={itemCategory} value={itemCategory}>
                    {itemCategory}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location-filter"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Location
              </label>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-light" />

                <input
                  id="location-filter"
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Enter area or city"
                  className="w-full rounded-lg border border-latte bg-cream py-3 pl-10 pr-4 text-sm text-espresso outline-none transition placeholder:text-muted-light focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
                />
              </div>
            </div>

            {/* Price Sorting */}
            <div>
              <label
                htmlFor="sort-filter"
                className="mb-2 block text-sm font-semibold text-cocoa"
              >
                Sort by
              </label>

              <select
                id="sort-filter"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full rounded-xl border border-latte bg-parchment px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-tomato transition hover:text-tomato-dark"
            >
              <X className="h-4 w-4" />
              Clear all filters
            </button>
          )}
        </div>

        {/* Result Summary */}
        <div className="mb-6 mt-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-espresso">
              Discover Delicious Choices
            </h2>

            {!loading && !error && (
              <p className="mt-1 text-sm text-muted">
                {pagination.totalItems} menu{" "}
                {pagination.totalItems === 1 ? "item" : "items"} found
              </p>
            )}
          </div>

          {category && (
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-tomato-soft px-4 py-2 text-xs font-semibold text-tomato-dark">
              {category}
              <button
                type="button"
                onClick={() => setCategory("")}
                aria-label="Remove category filter"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>

        {/* Loading */}
        {loading && <MenuSkeleton />}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-tomato-mist bg-parchment px-6 py-14 text-center">
            <Pizza className="mx-auto h-12 w-12 text-tomato-light" />

            <h3 className="mt-4 text-xl font-bold text-espresso">
              Unable to load the menu
            </h3>

            <p className="mt-2 text-sm text-muted">{error}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-tomato px-5 py-3 text-sm font-semibold text-white transition hover:bg-tomato-dark"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-latte-deep bg-parchment px-6 py-16 text-center">
            <Pizza className="mx-auto h-14 w-14 text-burnt-light" />

            <h3 className="mt-5 text-2xl font-bold text-espresso">
              No pizzas found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">
              We could not find any menu items matching your filters. Try
              another search or clear your filters.
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-tomato px-6 py-3 text-sm font-bold text-white transition hover:bg-tomato-dark"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Menu Cards */}
        {!loading && !error && items.length > 0 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => (
                <MenuCard
                  key={item._id || item.id}
                  item={item}
                  index={index}
                  onViewDetails={handleViewDetails}
                  sessionPending={sessionPending}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((current) => current - 1);
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-latte-deep bg-parchment px-4 py-3 text-sm font-semibold text-cocoa transition hover:border-tomato-light hover:text-tomato disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <span className="rounded-xl bg-tomato-soft px-5 py-3 text-sm font-bold text-tomato-dark">
                  Page {page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    setPage((current) => current + 1);
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-latte-deep bg-parchment px-4 py-3 text-sm font-semibold text-cocoa transition hover:border-tomato-light hover:text-tomato disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
