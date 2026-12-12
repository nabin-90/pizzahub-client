
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  PlusCircle,
  ClipboardList,
  CreditCard,
  Users,
  Receipt,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";

// Supported account roles
const VALID_ROLES = ["customer", "vendor", "admin"];

const ALL_ROLES = ["customer", "vendor", "admin"];
const NO_ROLES = [];

const ROLE_ROUTE_RULES = [
  {
    path: "/dashboard/profile-settings",
    roles: ALL_ROLES,
  },
  {
    path: "/dashboard/my-orders",
    roles: ["customer"],
  },
  {
    path: "/dashboard/my-menu-items",
    roles: ["vendor"],
  },
  {
    path: "/dashboard/add-menu-item",
    roles: ["vendor"],
  },
  {
    path: "/dashboard/customer-orders",
    roles: ["vendor"],
  },
  {
    path: "/dashboard/subscription",
    roles: ["vendor"],
  },
  {
    path: "/dashboard/manage-users",
    roles: ["admin"],
  },
  {
    path: "/dashboard/manage-menu-items",
    roles: ["admin"],
  },
  {
    path: "/dashboard/transactions",
    roles: ["admin"],
  },
];

// Decide which roles can access a route
const getAllowedRoles = (pathname) => {
  if (pathname === "/dashboard") {
    return ALL_ROLES;
  }

  const matchingRoute = ROLE_ROUTE_RULES.find(
    (route) =>
      pathname === route.path ||
      pathname.startsWith(`${route.path}/`)
  );

  return matchingRoute?.roles || NO_ROLES;
};

// Role-based navigation
const getNavigationItems = (role) => {
  const overview = {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  };

  const profile = {
    name: "Profile Settings",
    href: "/dashboard/profile-settings",
    icon: UserRound,
  };

  const customerLinks = [
    {
      name: "My Orders",
      href: "/dashboard/my-orders",
      icon: ShoppingBag,
    },
  ];

  const vendorLinks = [
    {
      name: "My Menu Items",
      href: "/dashboard/my-menu-items",
      icon: Pizza,
    },
    {
      name: "Add Menu Item",
      href: "/dashboard/add-menu-item",
      icon: PlusCircle,
    },
    {
      name: "Customer Orders",
      href: "/dashboard/customer-orders",
      icon: ClipboardList,
    },
    {
      name: "Subscription",
      href: "/dashboard/subscription",
      icon: CreditCard,
    },
  ];

  const adminLinks = [
    {
      name: "Manage Users",
      href: "/dashboard/manage-users",
      icon: Users,
    },
    {
      name: "Manage Menu Items",
      href: "/dashboard/manage-menu-items",
      icon: Pizza,
    },
    {
      name: "Transactions",
      href: "/dashboard/transactions",
      icon: Receipt,
    },
  ];

  if (role === "customer") {
    return [overview, ...customerLinks, profile];
  }

  if (role === "vendor") {
    return [overview, ...vendorLinks, profile];
  }

  if (role === "admin") {
    return [overview, ...adminLinks, profile];
  }

  return [];
};

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Better Auth session
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role =
    typeof user?.role === "string"
      ? user.role.toLowerCase()
      : "";

  const allowedRoles = getAllowedRoles(pathname);
  const hasAccess = allowedRoles.includes(role);

  // Authentication and role-based route protection
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    if (!VALID_ROLES.includes(role)) {
      router.replace("/");
      return;
    }

    if (user.isBlocked === true) {
      authClient.signOut().finally(() => {
        router.replace("/sign-in");
      });
      return;
    }

    if (!hasAccess) {
      router.replace("/dashboard");
    }
  }, [isPending, user, role, hasAccess, router]);

  // Logout
  const handleLogout = async () => {
    setLogoutLoading(true);
    setLogoutError("");

    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message);
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Dashboard logout failed:", error);
      setLogoutError(error.message || "Logout failed.");
    } finally {
      setLogoutLoading(false);
    }
  };

  const navItems = getNavigationItems(role);

  const avatarText =
    user?.name?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  const renderNavItems = (isMobile = false) => {
    return navItems.map((item) => {
      const Icon = item.icon;

      const isActive =
        item.href === "/dashboard"
          ? pathname === item.href
          : pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => {
            if (isMobile) setMobileOpen(false);
          }}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
            isActive
              ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
              : "text-gray-600 hover:bg-orange-50 hover:text-red-600"
          }`}
        >
          <Icon className="h-5 w-5" />
          <span>{item.name}</span>
        </Link>
      );
    });
  };

  // Loading / redirecting state
  if (
    isPending ||
    !user ||
    !VALID_ROLES.includes(role) ||
    !hasAccess
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fff8ef]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-red-500 border-t-transparent" />

          <p className="mt-4 text-sm text-gray-600">
            Verifying your account...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#fff8ef]">

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-orange-100 bg-white lg:flex">

        {/* Logo */}
        <div className="border-b border-orange-100 px-6 py-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
              <Pizza className="h-6 w-6" />
            </span>

            <div>
              <h1 className="text-xl font-extrabold text-gray-900">
                Pizza<span className="text-red-600">Hub</span>
              </h1>

              <p className="text-xs text-gray-500">
                {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-widest text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-2">
            {renderNavItems()}
          </nav>
        </div>

        {/* User Profile */}
        <div className="border-t border-orange-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-100 text-sm font-bold text-red-700">
              {user.image && !imageError ? (
                <img
                  src={user.image}
                  alt={user.name || "User"}
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                avatarText
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {user.name || "User"}
              </p>

              <p className="text-xs capitalize text-red-600">
                {role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutLoading}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut className="h-5 w-5" />

            {logoutLoading ? "Logging out..." : "Logout"}
          </button>

          {logoutError && (
            <p className="mt-2 px-2 text-xs text-red-600">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Mobile Header */}
        <header className="sticky top-0 z-40 border-b border-orange-100 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white">
                <Pizza className="h-5 w-5" />
              </span>

              <span className="text-lg font-extrabold text-gray-900">
                Pizza<span className="text-red-600">Hub</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg p-2 text-gray-700 hover:bg-orange-50"
              aria-label="Toggle dashboard navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {mobileOpen && (
            <div className="mt-4 space-y-3 border-t border-orange-100 pt-4">
              <nav className="space-y-2">
                {renderNavItems(true)}
              </nav>

              <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-3">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-red-100 font-bold text-red-700">
                  {user.image && !imageError ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    avatarText
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {user.name}
                  </p>

                  <p className="text-xs capitalize text-red-600">
                    {role}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                {logoutLoading ? "Logging out..." : "Logout"}
              </button>
            </div>
          )}
        </header>

        {/* Page Content */}
        <main className="min-h-screen flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
