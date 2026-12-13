"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  MapPin,
  CalendarDays,
  Mail,
  UserRound,
  Package,
  Clock3,
  CheckCircle2,
  XCircle,
  ImageIcon,
  ClipboardList,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

const statusIcons = {
  pending: Clock3,
  accepted: CheckCircle2,
  rejected: XCircle,
  cancelled: XCircle,
};

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingOrderId, setProcessingOrderId] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(`${API_URL}/vendor/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load customer orders.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");

      if (!isRefresh) {
        setOrders([]);
      }

      toast.error(err.message || "Failed to load customer orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleOrderAction = async (order, status) => {
    try {
      setProcessingOrderId(order._id);
      setError("");

      const token = await getTokenFromClient();

      const response = await fetch(
        `${API_URL}/vendor/orders/${order._id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${status} order.`);
      }

      toast.success(data.message || `Order ${status} successfully.`);

      await fetchOrders(true);
    } catch (err) {
      setError(err.message || "Failed to update order.");
      toast.error(err.message || "Failed to update order.");
    } finally {
      setProcessingOrderId("");
    }
  };

  const counts = {
    all: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    accepted: orders.filter((order) => order.status === "accepted").length,
    rejected: orders.filter((order) => order.status === "rejected").length,
    cancelled: orders.filter((order) => order.status === "cancelled").length,
  };

  const filters = [
    { label: "All Orders", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
  ];

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-red-600">
            Vendor Dashboard
          </p>

          <h1 className="text-2xl font-bold text-[#2b1c16] sm:text-3xl">
            Customer Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View incoming customer orders and manage their status.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={loading || refreshing || Boolean(processingOrderId)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh Orders
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Total Orders",
            value: counts.all,
            icon: ClipboardList,
            color: "text-gray-700",
          },
          {
            label: "Pending",
            value: counts.pending,
            icon: Clock3,
            color: "text-amber-600",
          },
          {
            label: "Accepted",
            value: counts.accepted,
            icon: CheckCircle2,
            color: "text-green-600",
          },
          {
            label: "Rejected",
            value: counts.rejected,
            icon: XCircle,
            color: "text-red-600",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <Icon size={19} className={stat.color} />
              </div>

              <p className="mt-3 text-2xl font-bold text-[#2b1c16]">
                {loading ? "—" : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Information */}
      <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
        <div className="flex items-start gap-3">
          <Clock3 className="mt-0.5 shrink-0 text-orange-600" size={20} />

          <div>
            <h2 className="font-semibold text-[#2b1c16]">
              Manage incoming orders
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              You can accept or reject only Pending orders. Once an order is
              processed, its status cannot be changed.
            </p>
          </div>
        </div>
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
              <span className="ml-2 opacity-80">{counts[item.value]}</span>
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
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 lg:grid-cols-2">
          {[1, 2, 3, 4].map((number) => (
            <div
              key={number}
              className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
            >
              <div className="h-5 w-1/2 rounded bg-gray-100" />
              <div className="mt-5 h-24 rounded-xl bg-gray-100" />
              <div className="mt-4 h-4 w-full rounded bg-gray-100" />
              <div className="mt-3 h-4 w-2/3 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredOrders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ClipboardList size={38} className="mx-auto mb-4 text-orange-500" />

          <h2 className="text-lg font-bold text-[#2b1c16]">
            {orders.length === 0
              ? "No customer orders yet"
              : "No orders in this category"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {orders.length === 0
              ? "New orders from customers will appear here."
              : "Try selecting another order status."}
          </p>
        </div>
      )}

      {/* Orders */}
      {!loading && filteredOrders.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredOrders.map((order) => {
            const status = order.status || "pending";
            const StatusIcon = statusIcons[status] || Clock3;

            const item = order.item;
            const customer = order.customer;

            const imageUrl = item?.images?.[0] || item?.image || "";

            const isProcessing = processingOrderId === order._id;

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Order header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      Order ID
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#2b1c16]">
                      #{order._id.slice(-8)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                      statusStyles[status] || statusStyles.pending
                    }`}
                  >
                    <StatusIcon size={14} />
                    {status}
                  </span>
                </div>

                <div className="space-y-5 p-5">
                  {/* Customer information */}
                  <div className="flex items-center gap-3">
                    {customer?.image ? (
                      <img
                        src={customer.image}
                        alt={customer.name || "Customer"}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                        <UserRound size={22} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="font-bold text-[#2b1c16]">
                        {customer?.name || "Customer"}
                      </h3>

                      <p className="flex items-center gap-1 break-all text-sm text-gray-500">
                        <Mail size={13} className="shrink-0" />
                        {customer?.email || "Email unavailable"}
                      </p>
                    </div>
                  </div>

                  {/* Ordered item */}
                  <div className="flex gap-4 rounded-xl bg-gray-50 p-3">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={item?.itemName || "Ordered item"}
                        className="h-24 w-24 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                        <ImageIcon size={30} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400">Ordered Item</p>

                      <h3 className="mt-1 font-bold text-[#2b1c16]">
                        {item?.itemName || "Item unavailable"}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {item?.category || "Category unavailable"}
                      </p>

                      <p className="mt-2 font-bold text-red-600">
                        ৳{Number(item?.price || 0).toLocaleString("en-BD")}
                      </p>
                    </div>
                  </div>

                  {/* Delivery information */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold text-gray-400">
                        <CalendarDays size={15} />
                        DELIVERY DATE
                      </p>

                      <p className="mt-2 text-sm font-semibold text-gray-700">
                        {formatDate(order.deliveryDate)}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold text-gray-400">
                        <Package size={15} />
                        ORDER PLACED
                      </p>

                      <p className="mt-2 text-sm font-semibold text-gray-700">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold text-gray-400">
                      <MapPin size={15} />
                      DELIVERY ADDRESS
                    </p>

                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {order.deliveryAddress || "Address unavailable"}
                    </p>
                  </div>

                  {/* Customer message */}
                  <div className="rounded-xl border border-gray-100 p-3">
                    <p className="text-xs font-semibold text-gray-400">
                      CUSTOMER MESSAGE
                    </p>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {order.message?.trim()
                        ? order.message
                        : "No additional instructions."}
                    </p>
                  </div>

                  {/* Accept / Reject / Order Status Message */}
                  {status === "pending" ? (
                    <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                      <button
                        onClick={() => handleOrderAction(order, "accepted")}
                        disabled={Boolean(processingOrderId)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 size={17} />
                        {isProcessing ? "Processing..." : "Accept Order"}
                      </button>

                      <button
                        onClick={() => handleOrderAction(order, "rejected")}
                        disabled={Boolean(processingOrderId)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject Order
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`rounded-xl border p-3 text-center text-sm font-medium ${
                        status === "cancelled"
                          ? "border-orange-100 bg-orange-50 text-orange-700"
                          : status === "accepted"
                            ? "border-green-100 bg-green-50 text-green-700"
                            : status === "rejected"
                              ? "border-red-100 bg-red-50 text-red-700"
                              : "border-gray-100 bg-gray-50 text-gray-500"
                      }`}
                    >
                      {status === "cancelled"
                        ? "This order was cancelled by the customer."
                        : status === "accepted"
                          ? "You have accepted this order."
                          : status === "rejected"
                            ? "You have rejected this order."
                            : "This order has already been processed."}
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
