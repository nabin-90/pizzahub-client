
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  MapPin,
  ImageIcon,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  inactive: "bg-gray-100 text-gray-700",
};

const statusIcons = {
  pending: Clock3,
  approved: CheckCircle2,
  rejected: XCircle,
  inactive: AlertCircle,
};

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function MyMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");

  const fetchMyItems = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(`${API_URL}/vendor/menu-items`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load your menu items."
        );
      }

      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMyItems();
  }, [fetchMyItems]);

  const filteredItems =
    filter === "all"
      ? items
      : items.filter((item) => item.status === filter);

  const counts = {
    all: items.length,
    pending: items.filter((item) => item.status === "pending").length,
    approved: items.filter((item) => item.status === "approved").length,
    rejected: items.filter((item) => item.status === "rejected").length,
    inactive: items.filter((item) => item.status === "inactive").length,
  };

  const filters = [
    { label: "All Items", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Inactive", value: "inactive" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-red-600">
            Vendor Dashboard
          </p>

          <h1 className="text-2xl font-bold text-[#2b1c16] sm:text-3xl">
            My Menu Items
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your submitted menu items and track their approval status.
          </p>
        </div>

        <button
          onClick={() => fetchMyItems(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Items", value: counts.all },
          { label: "Pending", value: counts.pending },
          { label: "Approved", value: counts.approved },
          { label: "Rejected", value: counts.rejected },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#2b1c16]">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-red-600 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:border-red-300"
            }`}
          >
            {item.label}
            {!loading && (
              <span className="ml-2 opacity-80">
                {counts[item.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
          <button
            onClick={() => fetchMyItems()}
            className="ml-2 font-bold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className="animate-pulse overflow-hidden rounded-2xl border bg-white"
            >
              <div className="h-48 bg-gray-100" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-gray-100" />
                <div className="h-4 w-full rounded bg-gray-100" />
                <div className="h-4 w-1/2 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
            <ImageIcon size={26} />
          </div>

          <h2 className="text-lg font-bold text-[#2b1c16]">
            {items.length === 0
              ? "You haven't added any menu items yet"
              : "No items in this category"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {items.length === 0
              ? "Add your first menu item to get started."
              : "Try selecting another status filter."}
          </p>
        </div>
      )}

      {/* Items */}
      {!loading && filteredItems.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const status = item.status || "pending";
            const StatusIcon = statusIcons[status] || AlertCircle;
            const imageUrl = item.images?.[0] || item.imageUrl || "";

            return (
              <article
                key={item._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-52 bg-gray-100">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={item.itemName || "Menu item"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <ImageIcon size={40} />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      statusStyles[status] || statusStyles.pending
                    }`}
                  >
                    <StatusIcon size={14} />
                    {status}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-[#2b1c16]">
                        {item.itemName || "Untitled Menu Item"}
                      </h2>

                      <span className="shrink-0 font-bold text-red-600">
                        ৳{Number(item.price || 0).toLocaleString("en-BD")}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.category || "Uncategorized"}
                    </p>
                  </div>

                  <p className="line-clamp-3 text-sm leading-6 text-gray-600">
                    {item.description || "No description available."}
                  </p>

                  <div className="space-y-2 border-t border-gray-100 pt-3 text-sm text-gray-500">
                    <p className="flex items-center gap-2">
                      <MapPin size={15} />
                      {item.location || "Location not provided"}
                    </p>

                    <p>
                      Submitted: {formatDate(item.createdAt)}
                    </p>

                    {item.reviewedAt && (
                      <p>
                        Reviewed: {formatDate(item.reviewedAt)}
                      </p>
                    )}
                  </div>

                  {status === "pending" && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                      Your menu item is waiting for Admin approval.
                    </div>
                  )}

                  {status === "approved" && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                      Your menu item has been approved and is available on the public menu.
                    </div>
                  )}

                  {status === "rejected" && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <p className="font-semibold">
                        Your menu item was rejected.
                      </p>

                      <p className="mt-1">
                        <span className="font-semibold">
                          Admin feedback:
                        </span>{" "}
                        {item.rejectionReason ||
                          "No rejection reason was provided."}
                      </p>
                    </div>
                  )}

                  {status === "inactive" && (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                      This menu item is currently inactive.
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
