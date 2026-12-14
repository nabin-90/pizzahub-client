import DashboardClient from "./DashboardClient";

// This dashboard depends on authenticated user data.
export const instant = false;

export default function DashboardPage() {
  return <DashboardClient />;
}