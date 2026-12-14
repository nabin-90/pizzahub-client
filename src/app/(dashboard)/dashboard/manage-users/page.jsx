"use client";

import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Search,
  Users,
  RefreshCw,
  ShieldCheck,
  Crown,
  X,
} from "lucide-react";

import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const roleOptions = [
  { label: "All Roles", value: "" },
  { label: "Customer", value: "customer" },
  { label: "Vendor", value: "vendor" },
  { label: "Admin", value: "admin" },
];

const roleBadgeStyles = {
  admin: "bg-espresso text-cream",
  vendor: "bg-saffron-soft text-saffron-dark",
  customer: "bg-burnt-soft text-tomato-dark",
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

function UserAvatar({ user }) {
  const [imageError, setImageError] = useState(false);

  const initial =
    user.name?.charAt(0).toUpperCase() ||
    user.email?.charAt(0).toUpperCase() ||
    "U";

  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-tomato-mist text-sm font-bold text-tomato-dark">
      {user.image && !imageError ? (
        <img
          src={user.image}
          alt={user.name || "User"}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [now] = useState(() => Date.now());
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      setLoading(true);
      setError("");

      try {
        const token = await getTokenFromClient();

        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (role) params.set("role", role);

        const queryString = params.toString();
        const response = await fetch(
          `${API_URL}/admin/users${queryString ? `?${queryString}` : ""}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load users.");
        }

        setUsers(Array.isArray(data.users) ? data.users : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Admin users fetch error:", err);
          setError(err.message || "Something went wrong.");
          setUsers([]);
          toast.error(err.message || "Failed to load users.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => controller.abort();
  }, [debouncedSearch, role, retry]);

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setRole("");
  };

  const hasFilters = Boolean(debouncedSearch || role);
  const isFiltering = Boolean(search.trim() || role);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-burnt-dark">
            <ShieldCheck size={16} />
            Admin Control
          </p>
          <h1 className="mt-2 text-3xl font-bold text-espresso sm:text-4xl">
            Manage Users
          </h1>
          <p className="mt-2 text-cocoa">
            View every registered PizzaHub account by role.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-latte bg-parchment px-4 py-2.5 text-sm font-semibold text-cocoa transition hover:bg-cream disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Search and filters */}
      <section className="rounded-xl border border-latte border-t-[3px] border-t-saffron bg-parchment p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <div>
            <label
              htmlFor="user-search"
              className="mb-2 block text-sm font-semibold text-cocoa"
            >
              Search by name or email
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-light" />
              <input
                id="user-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users..."
                className="w-full rounded-lg border border-latte bg-cream py-3 pl-10 pr-10 text-sm text-espresso outline-none transition placeholder:text-muted-light focus:border-tomato focus:bg-parchment focus:ring-2 focus:ring-tomato-mist"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-light transition hover:text-tomato"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="user-role-filter"
              className="mb-2 block text-sm font-semibold text-cocoa"
            >
              Filter by role
            </label>
            <select
              id="user-role-filter"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="w-full rounded-lg border border-latte bg-parchment px-4 py-3 text-sm text-espresso outline-none transition focus:border-tomato focus:ring-2 focus:ring-tomato-mist md:w-48"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {!loading &&
              !error &&
              `${users.length} user${users.length === 1 ? "" : "s"} found`}
          </p>

          {isFiltering && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-tomato transition hover:text-tomato-dark"
            >
              <X size={15} />
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center gap-4 rounded-xl border border-latte bg-parchment p-4"
            >
              <div className="h-10 w-10 animate-pulse rounded-full bg-latte" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-latte" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-latte" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-latte" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-tomato-line bg-parchment px-6 py-12 text-center">
          <p className="font-semibold text-espresso">
            Could not load users.
          </p>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-tomato px-5 py-3 text-sm font-semibold text-white transition hover:bg-tomato-dark"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && users.length === 0 && (
        <div className="rounded-xl border border-dashed border-latte-deep bg-parchment px-6 py-16 text-center">
          <Users className="mx-auto h-12 w-12 text-burnt-light" />
          <h2 className="mt-4 text-xl font-bold text-espresso">
            No users found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            {hasFilters
              ? "No registered accounts match your search and role filter. Try different keywords or clear the filters."
              : "There are no registered user accounts yet."}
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

      {/* Users table */}
      {!loading && !error && users.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-latte bg-parchment shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-latte bg-burnt-soft text-xs uppercase tracking-wide text-cocoa">
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    User
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Role
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Plan
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-bold">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const userRole = String(user.role || "").toLowerCase();
                  const isPremiumActive =
                    userRole === "vendor" &&
                    user.subscriptionPlan === "premium" &&
                    user.subscriptionExpiresAt &&
                    new Date(user.subscriptionExpiresAt).getTime() > now;

                  return (
                    <tr
                      key={user._id || user.id || user.email}
                      className="border-b border-sand transition last:border-b-0 hover:bg-cream"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-espresso">
                              {user.name || "Unnamed user"}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {user.email || "No email"}
                            </p>
                            {user.businessName && (
                              <p className="truncate text-xs text-muted">
                                {user.businessName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                            roleBadgeStyles[userRole] ||
                            "bg-sand text-cocoa"
                          }`}
                        >
                          {userRole || "Unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {userRole === "vendor" ? (
                          isPremiumActive ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-saffron-dark">
                              <Crown size={15} />
                              Premium
                            </span>
                          ) : (
                            <span className="font-medium text-muted">Free</span>
                          )
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.isBlocked ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-tomato">
                            <span className="h-2 w-2 rounded-full bg-tomato" />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-success">
                            <span className="h-2 w-2 rounded-full bg-success" />
                            Active
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
