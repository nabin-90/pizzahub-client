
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
  Home,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import ThemeToggle from "@/app/components/ThemeToggle";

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
  const home = {
    name: "Home",
    href: "/",
    icon: Home,
  };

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
    return [home, overview, ...customerLinks, profile];
  }

  if (role === "vendor") {
    return [home, overview, ...vendorLinks, profile];
  }

  if (role === "admin") {
    return [home, overview, ...adminLinks, profile];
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
          className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
            isActive
              ? "bg-saffron font-bold text-espresso shadow-md"
              : isMobile
                ? "text-cocoa hover:bg-burnt-soft hover:text-tomato"
                : "text-cream/70 hover:bg-white/10 hover:text-cream"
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
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-tomato border-t-transparent" />

          <p className="mt-4 text-sm text-cocoa">
            Verifying your account...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-cream">

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r-[3px] border-saffron bg-espresso lg:flex">

        {/* Logo */}
        <div className="border-b border-white/10 px-6 py-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-saffron text-espresso">
              <Pizza className="h-6 w-6" />
            </span>

            <div>
              <h1 className="font-display text-[22px] font-bold leading-none text-cream">
                Pizza<span className="italic text-saffron">Hub</span>
              </h1>

              <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cream/50">
                {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream/40">
            Main Menu
          </p>

          <nav className="space-y-1.5">
            {renderNavItems()}
          </nav>
        </div>

        {/* User Profile */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-white/10 p-3 ring-1 ring-white/10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-saffron text-sm font-bold text-espresso">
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
              <p className="truncate text-sm font-semibold text-cream">
                {user.name || "User"}
              </p>

              <p className="text-xs capitalize text-saffron">
                {role}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-lg px-1 py-1">
            <span className="text-sm font-medium text-cream/80">
              Appearance
            </span>
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutLoading}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-cream/80 transition hover:bg-white/10 hover:text-saffron disabled:opacity-50"
          >
            <LogOut className="h-5 w-5" />

            {logoutLoading ? "Logging out..." : "Logout"}
          </button>

          {logoutError && (
            <p className="mt-2 px-2 text-xs text-tomato-light">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Mobile Header */}
        <header className="sticky top-0 z-40 border-b border-latte bg-parchment px-4 py-3 shadow-[0_2px_0_0_var(--color-saffron)] lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-espresso text-saffron">
                <Pizza className="h-5 w-5" />
              </span>

              <span className="font-display text-xl font-bold text-espresso">
                Pizza<span className="italic text-tomato">Hub</span>
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="rounded-lg p-2 text-cocoa hover:bg-burnt-soft"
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
          </div>

          {mobileOpen && (
            <div className="mt-4 space-y-3 border-t border-latte pt-4">
              <nav className="space-y-2">
                {renderNavItems(true)}
              </nav>

              <div className="flex items-center gap-3 rounded-xl bg-burnt-soft p-3">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-tomato-mist font-bold text-tomato-dark">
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
                  <p className="truncate text-sm font-semibold text-espresso">
                    {user.name}
                  </p>

                  <p className="text-xs capitalize text-tomato">
                    {role}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-tomato hover:bg-tomato-soft"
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
