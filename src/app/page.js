
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Pizza,
  Leaf,
  Beef,
  ChefHat,
  Utensils,
  Coffee,
  ArrowRight,
  MapPin,
  Store,
  ShieldCheck,
  Heart,
  ShoppingBag,
  CheckCircle2,
  Flame,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85";

const categories = [
  {
    name: "Classic Pizzas",
    description: "Timeless favorites for every pizza lover.",
    icon: Pizza,
    color: "bg-tomato-soft text-tomato",
  },
  {
    name: "Vegetarian Pizzas",
    description: "Fresh vegetables, delicious flavors.",
    icon: Leaf,
    color: "bg-green-50 text-green-700",
  },
  {
    name: "Meat Lovers",
    description: "Loaded with rich, savory toppings.",
    icon: Beef,
    color: "bg-burnt-soft text-burnt-dark",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    description: "Discover creative combinations.",
    icon: ChefHat,
    color: "bg-saffron-soft text-saffron-dark",
  },
  {
    name: "Sides & Appetizers",
    description: "Perfect companions for your pizza.",
    icon: Utensils,
    color: "bg-saffron-soft text-saffron-dark",
  },
  {
    name: "Beverages & Desserts",
    description: "Complete your meal with a treat.",
    icon: Coffee,
    color: "bg-burnt-soft text-cocoa",
  },
];

const benefits = [
  {
    icon: Store,
    title: "Discover Local Restaurants",
    description:
      "Explore menus from different local pizza vendors in one convenient place.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed Menu Listings",
    description:
      "Browse menu items that have been reviewed and approved before appearing publicly.",
  },
  {
    icon: Heart,
    title: "More Choices, More Flavor",
    description:
      "Compare different pizza styles, prices, and restaurant locations.",
  },
];

const steps = [
  {
    number: "01",
    title: "Explore the Menu",
    description:
      "Browse pizza categories and discover items from local restaurants.",
  },
  {
    number: "02",
    title: "Choose Your Pizza",
    description:
      "Open an item to check its ingredients, price, location, and vendor.",
  },
  {
    number: "03",
    title: "Place Your Order",
    description:
      "Submit your delivery details and follow your order status from your dashboard.",
  },
];

function SectionHeading({ eyebrow, title, description, centered = true }) {
  return (
    <div className={`mb-10 ${centered ? "mx-auto text-center" : ""} max-w-2xl`}>
      <span className={`mb-4 block h-[3px] w-12 bg-saffron ${centered ? "mx-auto" : ""}`} />
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-burnt-dark">
        {eyebrow}
      </p>

      <h2 className="mt-3 text-3xl font-bold tracking-tight text-espresso sm:text-[2.6rem] sm:leading-[1.15]">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-base leading-7 text-cocoa">
          {description}
        </p>
      )}
    </div>
  );
}

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return `৳${amount.toLocaleString("en-BD")}`;
}

function FeaturedMenuSection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadFeaturedItems = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/menu/featured`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load featured pizzas."
          );
        }

        setItems(Array.isArray(result.items) ? result.items : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Featured menu request failed:", err);
          setError(err.message || "Unable to load featured pizzas.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadFeaturedItems();

    return () => controller.abort();
  }, [retry]);

  return (
    <section id="featured" className="bg-cream py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            centered={false}
            eyebrow="Customer favorites"
            title="Featured Pizza Picks"
            description="Explore approved and available menu items from our restaurant partners."
          />

          <Link
            href="/menu"
            className="mb-10 inline-flex items-center gap-2 self-start font-semibold text-tomato transition hover:gap-3 sm:self-auto"
          >
            Browse all menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-latte bg-parchment"
              >
                <div className="h-52 animate-pulse bg-latte" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-latte" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-latte" />
                  <div className="h-9 animate-pulse rounded bg-latte" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-tomato-mist bg-parchment px-6 py-12 text-center">
            <p className="font-semibold text-espresso">
              Could not load featured pizzas.
            </p>

            <p className="mt-2 text-sm text-muted">{error}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-tomato px-5 py-3 text-sm font-semibold text-white hover:bg-tomato-dark"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-latte-deep bg-parchment px-6 py-14 text-center">
            <Pizza className="mx-auto h-12 w-12 text-tomato-light" />

            <h3 className="mt-4 text-xl font-bold text-espresso">
              Fresh picks are coming soon!
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              There are no approved and active menu items yet. Check back
              after our restaurant partners publish their menus.
            </p>

            <Link
              href="/menu"
              className="mt-5 inline-flex items-center gap-2 font-semibold text-tomato hover:text-tomato-dark"
            >
              Explore the menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => {
                const imageUrl = item.images?.[0] || FALLBACK_IMAGE;

                const vendorName =
                  item.vendor?.businessName ||
                  item.vendor?.name ||
                  "Local restaurant";

                return (
                  <motion.article
                    key={item._id || item.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: index * 0.06 }}
                    className="group overflow-hidden rounded-xl border border-latte bg-parchment shadow-sm transition hover:-translate-y-1 hover:border-tomato-line hover:shadow-xl hover:shadow-tomato-mist/60"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-burnt-soft">
                      <img
                        src={imageUrl}
                        alt={item.itemName || "Pizza"}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      {item.vendor?.subscriptionPlan === "premium" && (
                        <span className="absolute left-4 top-4 rounded-full bg-saffron px-3 py-1 text-xs font-bold text-espresso shadow-sm">
                          Premium Vendor
                        </span>
                      )}

                      <span className="absolute bottom-4 right-4 rounded-md bg-espresso px-3 py-1.5 text-sm font-bold text-cream shadow">
                        {formatPrice(item.price)}
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-bold uppercase tracking-wide text-tomato">
                        {item.category || "Pizza"}
                      </p>

                      <h3 className="mt-2 line-clamp-1 text-xl font-bold text-espresso">
                        {item.itemName || "Delicious Pizza"}
                      </h3>

                      <div className="mt-3 space-y-2 text-sm text-muted">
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

                      <Link
                        href={`/menu/${item._id || item.id}`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-tomato-line px-4 py-3 text-sm font-bold text-tomato transition hover:border-tomato hover:bg-tomato hover:text-white"
                      >
                        View Details
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {items.length < 6 && (
              <p className="mt-6 text-center text-sm text-muted">
                More featured items will appear as restaurants publish
                additional approved menu items.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-cream text-espresso">
      {/* HERO BANNER */}
      <section className="relative border-b border-latte bg-cream">
        <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-saffron/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-tomato-mist/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="text-center lg:text-left"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron-line bg-parchment px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-tomato-dark shadow-sm">
              <Flame className="h-4 w-4 text-burnt" />
              Find your next favorite slice
            </span>

            <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight text-espresso sm:text-6xl lg:text-7xl">
              Great Pizza.
              <br />
              <span className="italic text-tomato">Local Flavor.</span>
              <br />
              One Place.
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-cocoa sm:text-lg lg:mx-0">
              Discover delicious pizzas from local restaurants, explore
              different flavors, and place your order with ease.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/menu"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-tomato px-8 py-4 font-bold text-white shadow-lg shadow-tomato/25 transition hover:bg-tomato-dark"
              >
                Explore Pizza Menu
                <ArrowRight className="h-5 w-5" />
              </Link>

              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center rounded-full border border-espresso/25 bg-transparent px-8 py-4 font-bold text-espresso transition hover:border-espresso hover:bg-espresso hover:text-cream"
              >
                Join PizzaHub
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium text-cocoa lg:justify-start">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Local restaurant choices
              </span>

              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Easy order tracking
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.15 }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="absolute -inset-3 rotate-2 rounded-[1.75rem] bg-saffron sm:-inset-4" />

            <div className="relative overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-parchment shadow-2xl">
              <img
                src={FALLBACK_IMAGE}
                alt="Freshly prepared pizza with delicious toppings"
                className="h-[360px] w-full object-cover sm:h-[460px]"
              />

              <div className="absolute inset-x-4 bottom-4 rounded-xl bg-espresso/95 p-4 shadow-xl backdrop-blur">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-saffron text-espresso">
                    <Pizza className="h-7 w-7" />
                  </div>

                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold text-cream">
                      Your next pizza adventure
                    </p>

                    <p className="mt-0.5 text-xs text-cream/70">
                      Explore local menus and find your favorite.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -right-3 top-8 hidden rounded-lg bg-espresso px-4 py-3 shadow-xl sm:block">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-saffron">
                Made for pizza lovers
              </p>
              <p className="mt-1 font-display text-base font-semibold italic text-cream">
                Discover more flavors
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURED MENU */}
      <FeaturedMenuSection />

      {/* CATEGORIES */}
      <section id="categories" className="border-b border-latte bg-parchment py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Find your flavor"
            title="Explore Pizza Categories"
            description="From traditional favorites to creative specialties, discover something for every craving."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const Icon = category.icon;

              return (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link
                    href={`/menu?category=${encodeURIComponent(category.name)}`}
                    className="group flex h-full items-center gap-4 rounded-lg border border-latte bg-cream p-5 transition hover:-translate-y-1 hover:border-tomato-line hover:shadow-lg hover:shadow-tomato-mist/50"
                  >
                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg ${category.color}`}>
                      <Icon className="h-7 w-7" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-espresso transition group-hover:text-tomato">
                        {category.name}
                      </span>

                      <span className="mt-1 block text-sm leading-6 text-muted">
                        {category.description}
                      </span>
                    </span>

                    <ArrowRight className="h-5 w-5 shrink-0 text-latte-deep transition group-hover:translate-x-1 group-hover:text-tomato" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE PIZZAHUB */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why PizzaHub?"
            title="A Better Way to Discover Pizza"
            description="We bring local pizza restaurants and hungry customers together through one simple platform."
          />

          <div className="grid gap-6 md:grid-cols-3">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;

              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="rounded-xl border border-latte border-t-[3px] border-t-saffron bg-parchment p-7 shadow-sm"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-espresso text-saffron">
                    <Icon className="h-7 w-7" />
                  </span>

                  <h3 className="mt-6 font-display text-[1.35rem] font-bold text-espresso">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 leading-7 text-cocoa">
                    {benefit.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Simple process"
            title="How PizzaHub Works"
            description="Discover a pizza, choose a restaurant, and place your order in just a few steps."
          />

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="relative rounded-xl border border-latte bg-parchment p-7"
              >
                <span className="font-display text-6xl font-black italic tracking-tight text-saffron">
                  {step.number}
                </span>

                <h3 className="mt-4 font-display text-[1.35rem] font-bold text-espresso">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-cocoa">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] border-t-[3px] border-saffron bg-espresso px-6 py-14 text-center shadow-xl sm:px-12">
          <ShoppingBag className="mx-auto h-10 w-10 text-saffron" />

          <h2 className="mt-5 text-3xl font-bold text-cream sm:text-4xl">
            Ready for Your Next <span className="italic text-saffron">Favorite Pizza?</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-cream/70">
            Explore local restaurants and find the flavors you have been
            craving.
          </p>

          <Link
            href="/menu"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-saffron px-8 py-4 font-bold text-espresso transition hover:bg-saffron-mist"
          >
            Browse Pizza Menu
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
