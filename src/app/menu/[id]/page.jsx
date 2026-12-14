
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Store,
  Pizza,
  CalendarDays,
  ShoppingBag,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";


const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85";

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return `৳${amount.toLocaleString("en-BD")}`;
};

const getTodayDate = () => {
  const date = new Date();

  date.setMinutes(
    date.getMinutes() - date.getTimezoneOffset()
  );

  return date.toISOString().slice(0, 10);
};

function MenuDetailsContent() {
  const { id } = useParams();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role =
    typeof user?.role === "string"
      ? user.role.toLowerCase()
      : "";

  const [item, setItem] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  const [formData, setFormData] = useState({
    deliveryDate: "",
    deliveryAddress: "",
    message: "",
  });

  const [orderLoading, setOrderLoading] = useState(false);

  // Check login and load item details
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      setRedirecting(true);

      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(`/menu/${id}`)}`
      );

      return;
    }

    if (!id) return;

    const controller = new AbortController();

    const loadMenuDetails = async () => {
      setLoading(true);
      setError("");

      try {
        const token = await getTokenFromClient();

        const response = await fetch(
          `${API_URL}/menu/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load menu details."
          );
        }

        setItem(result.item);
        setSelectedImage(0);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Menu details error:", err);
          setError(
            err.message || "Unable to load menu details."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadMenuDetails();

    return () => controller.abort();
  }, [id, isPending, user, router]);

  // Update form fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Current vendor / item information
  const isOwnItem =
    role === "vendor" &&
    String(item?.vendorId || "") === String(user?.id || "");

  const canOrder =
    role === "customer" || role === "vendor";

  const images =
    item?.images?.length > 0
      ? item.images
      : [FALLBACK_IMAGE];

  const currentImage =
    images[selectedImage] || FALLBACK_IMAGE;

  // Place order
  const handleOrderSubmit = async (event) => {
    event.preventDefault();

    if (!user) {
      toast.error("Please sign in to place an order.");

      router.push(
        `/sign-in?callbackURL=${encodeURIComponent(`/menu/${id}`)}`
      );

      return;
    }

    if (role === "admin") {
      toast.error("Admin accounts cannot place customer orders.");
      return;
    }

    if (!canOrder) {
      toast.error("You are not allowed to place an order.");
      return;
    }

    if (isOwnItem) {
      toast.error("You cannot order your own menu item.");
      return;
    }

    if (!formData.deliveryDate) {
      toast.error("Please select a delivery date.");
      return;
    }

    if (formData.deliveryDate < getTodayDate()) {
      toast.error("Delivery date cannot be in the past.");
      return;
    }

    setOrderLoading(true);

    const toastId = toast.loading("Placing your order...");

    try {
      const token = await getTokenFromClient();

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          itemId: item._id,
          deliveryDate: formData.deliveryDate,
          deliveryAddress: formData.deliveryAddress,
          message: formData.message,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to place your order."
        );
      }

      toast.success(result.message || "Order placed successfully!", {
        id: toastId,
      });

      setFormData({
        deliveryDate: "",
        deliveryAddress: "",
        message: "",
      });
    } catch (err) {
      console.error("Order submission error:", err);

      toast.error(
        err.message || "Something went wrong. Please try again.",
        { id: toastId }
      );
    } finally {
      setOrderLoading(false);
    }
  };

  // Loading state
  if (isPending || loading || redirecting) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-cream">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#29231f",
              color: "#f6efe3",
              border: "1px solid #e8b95f",
              borderRadius: "10px",
              fontSize: "14px",
            },
          }}
        />

        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-tomato" />

          <p className="mt-4 text-sm font-medium text-cocoa">
            {redirecting
              ? "Redirecting to sign in..."
              : "Loading pizza details..."}
          </p>
        </div>
      </main>
    );
  }

  // Error / Not Found state
  if (error || !item) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-cream px-4">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#29231f",
              color: "#f6efe3",
              border: "1px solid #e8b95f",
              borderRadius: "10px",
              fontSize: "14px",
            },
          }}
        />

        <div className="w-full max-w-md rounded-2xl border border-tomato-mist bg-parchment p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto h-14 w-14 text-tomato-mid" />

          <h1 className="mt-5 text-2xl font-bold text-espresso">
            Pizza not found
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted">
            {error || "This menu item may have been removed or is no longer available."}
          </p>

          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tomato px-6 py-3 text-sm font-bold text-white transition hover:bg-tomato-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </Link>
        </div>
      </main>
    );
  }

  const vendorName =
    item.vendor?.businessName ||
    item.vendor?.name ||
    "Local restaurant";

  return (
    <main className="min-h-screen bg-cream py-10 sm:py-14">
      <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#29231f",
              color: "#f6efe3",
              border: "1px solid #e8b95f",
              borderRadius: "10px",
              fontSize: "14px",
            },
          }}
        />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/menu")}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-cocoa transition hover:text-tomato"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </button>

        <div className="grid items-start gap-8 lg:grid-cols-2">

          {/* Left: Images */}
          <section className="overflow-hidden rounded-3xl border border-latte bg-parchment p-3 shadow-sm sm:p-5">

            <div className="relative h-72 overflow-hidden rounded-2xl bg-burnt-soft sm:h-[440px]">
              <img
                src={currentImage}
                alt={item.itemName}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="h-full w-full object-cover"
              />

              {item.vendor?.subscriptionPlan === "premium" && (
                <span className="absolute left-4 top-4 rounded-full bg-saffron px-4 py-2 text-xs font-bold text-espresso shadow">
                  Premium Vendor
                </span>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage(
                        (selectedImage - 1 + images.length) % images.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-espresso shadow transition hover:bg-parchment"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage(
                        (selectedImage + 1) % images.length
                      )
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-espresso shadow transition hover:bg-parchment"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      selectedImage === index
                        ? "border-tomato"
                        : "border-transparent hover:border-burnt-light"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${item.itemName} ${index + 1}`}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Right: Item Information */}
          <section>
            <div className="rounded-3xl border border-latte bg-parchment p-6 shadow-sm sm:p-8">

              <span className="inline-flex items-center gap-2 rounded-full bg-tomato-soft px-4 py-2 text-xs font-bold uppercase tracking-wide text-tomato">
                <Pizza className="h-4 w-4" />
                {item.category || "Pizza"}
              </span>

              <h1 className="mt-5 text-3xl font-black tracking-tight text-espresso sm:text-4xl">
                {item.itemName}
              </h1>

              <p className="mt-4 text-3xl font-extrabold text-tomato">
                {formatPrice(item.price)}
              </p>

              <p className="mt-6 whitespace-pre-line text-base leading-8 text-cocoa">
                {item.description || "A delicious choice from our local restaurant partner."}
              </p>

              <div className="my-7 space-y-4 border-y border-latte py-6">

                <div className="flex items-start gap-3">
                  <Store className="mt-0.5 h-5 w-5 shrink-0 text-tomato" />

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                      Restaurant
                    </p>

                    <p className="mt-1 font-bold text-espresso">
                      {vendorName}
                    </p>

                    {item.vendor?.name && item.vendor.name !== vendorName && (
                      <p className="mt-1 text-sm text-muted">
                        Owner: {item.vendor.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-tomato" />

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-light">
                      Restaurant Location
                    </p>

                    <p className="mt-1 font-medium text-espresso">
                      {item.location || "Location not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-tomato" />

                  <div>
                    <p className="font-semibold text-espresso">
                      Reviewed Menu Item
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      This item is approved and available for ordering.
                    </p>
                  </div>
                </div>
              </div>

              {/* Own Vendor Item */}
              {isOwnItem && (
                <div className="rounded-xl border border-latte-deep bg-burnt-soft p-4">
                  <p className="font-semibold text-burnt-dark">
                    This is your own menu item.
                  </p>

                  <p className="mt-1 text-sm text-burnt-dark">
                    You cannot place an order for your own item.
                  </p>
                </div>
              )}

              {/* Admin Restriction */}
              {role === "admin" && (
                <div className="rounded-xl border border-latte-deep bg-burnt-soft p-4">
                  <p className="font-semibold text-espresso">
                    Admin account
                  </p>

                  <p className="mt-1 text-sm text-cocoa">
                    Admin accounts cannot place customer orders.
                  </p>
                </div>
              )}

              {/* Order Form */}
              {canOrder && !isOwnItem && (
                <form
                  onSubmit={handleOrderSubmit}
                  className="mt-7 rounded-xl border border-latte border-t-[3px] border-t-saffron bg-burnt-soft p-5 sm:p-6"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-tomato-mist text-tomato">
                      <ShoppingBag className="h-5 w-5" />
                    </span>

                    <div>
                      <h2 className="text-xl font-bold text-espresso">
                        Place Your Order
                      </h2>

                      <p className="mt-1 text-xs text-muted">
                        Provide your delivery information.
                      </p>
                    </div>
                  </div>

                  {/* Delivery Date */}
                  <div>
                    <label
                      htmlFor="deliveryDate"
                      className="mb-2 block text-sm font-semibold text-cocoa"
                    >
                      Delivery Date *
                    </label>

                    <div className="relative">
                      <CalendarDays className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-light" />

                      <input
                        id="deliveryDate"
                        name="deliveryDate"
                        type="date"
                        min={getTodayDate()}
                        value={formData.deliveryDate}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-latte bg-parchment py-3 pl-11 pr-4 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
                      />
                    </div>
                  </div>

                  {/* Delivery Address */}
                  <div className="mt-5">
                    <label
                      htmlFor="deliveryAddress"
                      className="mb-2 block text-sm font-semibold text-cocoa"
                    >
                      Delivery Address *
                    </label>

                    <textarea
                      id="deliveryAddress"
                      name="deliveryAddress"
                      value={formData.deliveryAddress}
                      onChange={handleChange}
                      minLength={8}
                      maxLength={300}
                      rows={3}
                      required
                      placeholder="Enter your full delivery address..."
                      className="w-full resize-y rounded-xl border border-latte bg-parchment px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
                    />
                  </div>

                  {/* Additional Message */}
                  <div className="mt-5">
                    <label
                      htmlFor="message"
                      className="mb-2 block text-sm font-semibold text-cocoa"
                    >
                      Additional Message
                      <span className="ml-2 font-normal text-muted-light">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      maxLength={500}
                      rows={3}
                      placeholder="Special instructions for your order..."
                      className="w-full resize-y rounded-xl border border-latte bg-parchment px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist"
                    />

                    <p className="mt-1 text-right text-xs text-muted-light">
                      {formData.message.length}/500
                    </p>
                  </div>

                  <div className="mt-5 flex items-start gap-2 rounded-xl border border-green-100 bg-green-50 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />

                    <p className="text-xs leading-5 text-green-800">
                      Your order will be submitted with Pending status.
                      The restaurant will review your request.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={orderLoading}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tomato px-6 py-4 font-bold text-white shadow-lg shadow-tomato/20 transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {orderLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        Place Order
                        <ArrowRight className="h-5 w-5" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function MenuDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-cream">
          <p className="text-sm font-medium text-cocoa">
            Loading pizza details...
          </p>
        </main>
      }
    >
      <MenuDetailsContent />
    </Suspense>
  );
}