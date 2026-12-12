
"use client";

import { authClient } from "@/app/lib/auth-client";
import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  ShieldCheck,
} from "lucide-react";

export default function DashboardPage() {
  const { data: session } = authClient.useSession();

  const user = session?.user;
  const role = user?.role || "customer";

  const roleMessages = {
    customer: "Explore delicious pizzas and keep track of your orders.",
    vendor: "Manage your menu items, customer orders, and subscription.",
    admin: "Manage users, review menu items, and monitor transactions.",
  };

  const roleMessage =
    roleMessages[role] || "Welcome to your PizzaHub dashboard.";

  return (
    <div className="mx-auto max-w-7xl">

      <div className="mb-8">
        <p className="text-sm font-semibold text-red-600">
          PizzaHub Dashboard
        </p>

        <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
          Welcome back, {user?.name || "User"}!
        </h1>

        <p className="mt-2 text-gray-600">
          {roleMessage}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 p-6 shadow-lg sm:p-8">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex rounded-xl bg-white/20 p-3 text-white">
            <LayoutDashboard className="h-8 w-8" />
          </div>

          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Your PizzaHub Workspace
          </h2>

          <p className="mt-3 leading-7 text-orange-50">
            Manage your PizzaHub activities from one place.
            Your dashboard is organized according to your account role.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-red-600">
            <Pizza className="h-6 w-6" />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            PizzaHub Menu
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Explore our delicious menu and discover your favorite pizzas.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-red-600">
            <ShoppingBag className="h-6 w-6" />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            Manage Activities
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Your dashboard provides access to the features available for your role.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-red-600">
            <ShieldCheck className="h-6 w-6" />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            Secure Account
          </h3>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Your account permissions are managed according to your assigned role.
          </p>
        </div>

      </div>
    </div>
  );
}
