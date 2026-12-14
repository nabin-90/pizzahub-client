"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Crown,
  Loader2,
  Save,
  CalendarDays,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ProfileSettingsPage() {
  const router = useRouter();

  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  const role =
    typeof user?.role === "string" ? user.role.toLowerCase() : "";

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [formUserId, setFormUserId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [now] = useState(() => Date.now());

  // Initialise the form from the signed-in user (render-time adjustment
  // avoids an effect-driven state sync).
  if (user && formUserId !== user.id) {
    setFormUserId(user.id);
    setName(user.name || "");
    setImage(user.image || "");
    setImageError(false);
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 1 || trimmedName.length > 100) {
      toast.error("Please enter your full name (up to 100 characters).");
      return;
    }

    if (trimmedImage) {
      try {
        const parsed = new URL(trimmedImage);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("unsupported protocol");
        }
      } catch {
        toast.error("Profile image must be a valid http(s) image URL.");
        return;
      }
    }

    setSaving(true);
    const toastId = toast.loading("Saving your profile...");

    try {
      // Only name and image are ever sent. Role, subscriptionPlan and
      // subscriptionExpiresAt are server-side only (input: false in the
      // Better Auth schema, plus a hook rejecting role changes).
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      });

      if (error) {
        throw new Error(error.message || "Failed to update your profile.");
      }

      toast.success("Profile updated successfully!", { id: toastId });

      if (typeof refetch === "function") {
        await refetch();
      }

      router.refresh();
    } catch (err) {
      toast.error(err.message || "Failed to update your profile.", {
        id: toastId,
      });
    } finally {
      setSaving(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-tomato-mist border-t-tomato" />
          <p className="mt-4 text-sm text-muted">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-tomato-line bg-parchment p-8 text-center">
        <p className="font-semibold text-espresso">
          Your profile could not be loaded.
        </p>
        <p className="mt-2 text-sm text-muted">
          Please sign in again to manage your profile settings.
        </p>
      </div>
    );
  }

  const isPremiumActive =
    user.subscriptionPlan === "premium" &&
    user.subscriptionExpiresAt &&
    new Date(user.subscriptionExpiresAt).getTime() > now;

  const avatarText =
    user.name?.charAt(0).toUpperCase() ||
    user.email?.charAt(0).toUpperCase() ||
    "U";

  const inputClasses =
    "w-full rounded-lg border border-latte-deep bg-cream px-4 py-3 text-espresso outline-none transition focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist";

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7">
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

      {/* Header */}
      <div>
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-burnt-dark">
          <UserRound size={16} />
          Your Account
        </p>
        <h1 className="mt-2 text-3xl font-bold text-espresso sm:text-4xl">
          Profile Settings
        </h1>
        <p className="mt-2 text-cocoa">
          Update how your name and photo appear across PizzaHub.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        {/* Editable profile */}
        <section className="rounded-xl border border-latte border-t-[3px] border-t-saffron bg-parchment p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar preview */}
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-saffron font-display text-2xl font-bold text-espresso">
                {image.trim() && !imageError ? (
                  <img
                    src={image.trim()}
                    alt={name.trim() || user.name || "User"}
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  avatarText
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold text-espresso">
                  {name.trim() || user.name || "User"}
                </p>
                <p className="truncate text-sm text-muted">{user.email}</p>
                {role && (
                  <span className="mt-1 inline-flex rounded-full bg-burnt-soft px-2.5 py-1 text-xs font-semibold capitalize text-tomato-dark">
                    {role}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-sm font-medium text-cocoa"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                maxLength={100}
                required
                autoComplete="name"
                className={inputClasses}
              />
            </div>

            <div>
              <label
                htmlFor="profile-image"
                className="mb-1.5 block text-sm font-medium text-cocoa"
              >
                Profile Image URL <span className="text-muted">(Optional)</span>
              </label>
              <input
                id="profile-image"
                type="url"
                value={image}
                onChange={(event) => {
                  setImage(event.target.value);
                  setImageError(false);
                }}
                placeholder="https://example.com/image.jpg"
                autoComplete="off"
                className={inputClasses}
              />
              <p className="mt-1 text-xs text-muted">
                Leave empty to remove your current profile image.
              </p>
            </div>

            {/* Read-only email */}
            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-cocoa"
              >
                <Mail size={14} className="text-muted" />
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email || ""}
                disabled
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-latte bg-sand px-4 py-3 text-muted"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tomato px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato/20 transition hover:bg-tomato-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </section>

        {/* Read-only account details */}
        <section className="space-y-6">
          <div className="rounded-xl border border-latte bg-parchment p-6 shadow-sm sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-espresso">
              <ShieldCheck size={19} className="text-tomato" />
              Account Details
            </h2>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-sand pb-4">
                <dt className="text-muted">Role</dt>
                <dd className="font-semibold capitalize text-espresso">
                  {role || "Not available"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 border-b border-sand pb-4">
                <dt className="text-muted">Member since</dt>
                <dd className="flex items-center gap-1.5 font-semibold text-espresso">
                  <CalendarDays size={14} className="text-muted" />
                  {formatDate(user.createdAt)}
                </dd>
              </div>

              {role === "vendor" && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-1.5 text-muted">
                    <Crown size={14} className="text-saffron-dark" />
                    Subscription
                  </dt>
                  <dd className="text-right">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                        isPremiumActive
                          ? "bg-saffron-soft text-saffron-dark"
                          : "bg-sand text-cocoa"
                      }`}
                    >
                      {isPremiumActive ? "Premium" : "Free"}
                    </span>
                    {user.subscriptionExpiresAt && (
                      <p className="mt-1 text-xs text-muted">
                        {isPremiumActive ? "Renews / ends" : "Expired"}{" "}
                        {formatDate(user.subscriptionExpiresAt)}
                      </p>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-xl border border-latte bg-burnt-soft p-5 text-sm leading-6 text-cocoa">
            <p className="font-bold text-espresso">Good to know</p>
            <p className="mt-1">
              Your role and subscription plan cannot be changed from profile
              settings. Vendors manage their plan from the Subscription page
              in the dashboard.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
