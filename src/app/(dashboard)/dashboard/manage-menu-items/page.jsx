
"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Clock3,
  ImageIcon,
  MapPin,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const filters = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "All Items", value: "all" },
];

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

function getItemName(item) {
  return item.itemName || item.name || "Untitled Menu Item";
}

export default function ManageMenuItemsPage() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [actionId, setActionId] = useState("");
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        setError("");
        setSuccessMessage("");

        const token = await getTokenFromClient();

        const response = await fetch(
          `${API_URL}/admin/menu-items?status=${statusFilter}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load menu items"
          );
        }

        if (isMounted) {
          setItems(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong");
          setItems([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMenuItems();

    return () => {
      isMounted = false;
    };
  }, [statusFilter, refreshKey]);

  const handleReview = async (itemId, status) => {
    try {
      setActionId(itemId);
      setError("");
      setSuccessMessage("");

      const token = await getTokenFromClient();

      const body = { status };

      const reason = rejectionReasons[itemId]?.trim();

      if (status === "rejected" && reason) {
        body.rejectionReason = reason;
      }

      const response = await fetch(
        `${API_URL}/admin/menu-items/${itemId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${status} menu item`
        );
      }

      setSuccessMessage(
        data.message || `Menu item ${status} successfully`
      );

      setRejectionReasons((previous) => {
        const updated = { ...previous };
        delete updated[itemId];
        return updated;
      });

      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setActionId("");
    }
  };

  const pendingCount = items.filter(
    (item) => item.status === "pending"
  ).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-600">
            <ShieldCheck size={18} />
            Admin Control
          </div>

          <h1 className="text-2xl font-bold text-[#2b1c16] sm:text-3xl">
            Menu Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review vendor submissions and manage menu item
            approvals.
          </p>
        </div>

        <button
          onClick={() => setRefreshKey((previous) => previous + 1)}
          disabled={loading || Boolean(actionId)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Information */}
      <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
        <div className="flex gap-3">
          <Clock3 className="mt-0.5 shrink-0 text-orange-600" size={20} />
          <div>
            <h2 className="font-semibold text-[#2b1c16]">
              Review vendor submissions
            </h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Only pending items can be approved or rejected.
              Approved items become available on the public menu.
              Vendor subscription limits are checked by the server.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              statusFilter === filter.value
                ? "bg-red-600 text-white shadow-sm"
                : "border border-gray-200 bg-white text-gray-600 hover:border-red-300 hover:text-red-600"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Feedback */}
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Content Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#2b1c16]">
            {filters.find((filter) => filter.value === statusFilter)?.label}
            {" "}Menu Items
          </h2>
          {!loading && (
            <p className="mt-1 text-sm text-gray-500">
              {items.length} item{items.length !== 1 ? "s" : ""} found
              {statusFilter === "pending"
                ? ` · ${pendingCount} awaiting review`
                : ""}
            </p>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
            >
              <div className="h-52 bg-gray-100" />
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
      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
            <ImageIcon size={26} />
          </div>

          <h3 className="text-lg font-bold text-[#2b1c16]">
            No menu items found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            There are currently no items in this category.
          </p>
        </div>
      )}

      {/* Menu Items */}
      {!loading && items.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const imageUrl =
              item.images?.[0] || item.imageUrl || "";

            const isPending = item.status === "pending";
            const isProcessing = actionId === item._id;

            return (
              <article
                key={item._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Image */}
                <div className="relative h-52 bg-gray-100">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={getItemName(item)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <ImageIcon size={40} />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      item.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : item.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-4 p-5">
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-[#2b1c16]">
                        {getItemName(item)}
                      </h3>

                      <span className="shrink-0 font-bold text-red-600">
                        ৳{Number(item.price || 0).toLocaleString("en-BD")}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500">
                      {item.category || "Uncategorized"}
                    </p>
                  </div>

                  <p className="line-clamp-3 min-h-[60px] text-sm leading-5 text-gray-600">
                    {item.description || "No description provided."}
                  </p>

                  <div className="space-y-2 border-t border-gray-100 pt-3 text-sm text-gray-500">
                    <p className="flex items-center gap-2">
                      <MapPin size={15} className="shrink-0" />
                      {item.location || "Location not provided"}
                    </p>

                    <p className="break-all">
                      <span className="font-medium text-gray-700">
                        Vendor ID:
                      </span>{" "}
                      {String(item.vendorId || "Unavailable")}
                    </p>

                    <p>
                      <span className="font-medium text-gray-700">
                        Submitted:
                      </span>{" "}
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  {/* Rejection Reason */}
                  {item.status === "rejected" &&
                    item.rejectionReason && (
                      <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        <span className="font-semibold">
                          Rejection reason:
                        </span>{" "}
                        {item.rejectionReason}
                      </div>
                    )}

                  {/* Review Actions */}
                  {isPending && (
                    <div className="space-y-3 border-t border-gray-100 pt-4">
                      <textarea
                        rows={2}
                        value={rejectionReasons[item._id] || ""}
                        onChange={(event) =>
                          setRejectionReasons((previous) => ({
                            ...previous,
                            [item._id]: event.target.value,
                          }))
                        }
                        maxLength={500}
                        placeholder="Rejection reason (optional)"
                        disabled={Boolean(actionId)}
                        className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:bg-gray-50"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() =>
                            handleReview(item._id, "approved")
                          }
                          disabled={Boolean(actionId)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Check size={17} />
                          {isProcessing ? "Processing..." : "Approve"}
                        </button>

                        <button
                          onClick={() =>
                            handleReview(item._id, "rejected")
                          }
                          disabled={Boolean(actionId)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X size={17} />
                          Reject
                        </button>
                      </div>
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
