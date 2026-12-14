import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

import ConditionalNavbar from "./components/ConditionalNavbar";
import Footer from "./components/Footer";
import { Suspense } from "react";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700", "900"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "PizzaHub — Modern Artisan Pizzeria",
  description:
    "Discover artisan pizzas from local restaurants, explore curated menus, and order your next favorite slice.",
};

// Runs before first paint: restores the saved theme from localStorage, or
// falls back to the OS preference on first visit. Applying the class here
// (instead of during React render) avoids both theme flash and hydration
// mismatch. Keep the storage key in sync with components/ThemeToggle.jsx.
const themeInitScript = `(function(){try{var stored=localStorage.getItem("pizzahub-theme");var isDark=stored?stored==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(isDark){document.documentElement.classList.add("dark");}document.documentElement.style.colorScheme=isDark?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-cream font-sans text-espresso">
        <Suspense fallback={null}>
          <ConditionalNavbar />
        </Suspense>

        {children}

        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}
