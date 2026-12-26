
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Home as HomeIcon,
  BookOpen,
  LayoutDashboard,
  Sparkles,
  ChevronDown,
  LogOut,
  User,
  ShoppingCart,
  LogIn,
  Menu,
  X,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";
import CartDrawer from "./CartDrawer";
import LanguageToggle from "./LanguageToggle";

const navItems = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Plans & Pricing", href: "/packages", icon: Sparkles },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const syncCart = () => {
      try {
        const stored = JSON.parse(localStorage.getItem("cart") || "[]");
        setCartItems(Array.isArray(stored) ? stored : []);
      } catch (err) {
        console.error("Failed to load cart:", err);
        setCartItems([]);
      }
    };

    syncCart();
    window.addEventListener("cartUpdated", syncCart);

    return () => window.removeEventListener("cartUpdated", syncCart);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
      setIsMobileNavOpen(false);
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "User";

  const hasCartItems = cartItems.length > 0;

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-brand-border bg-brand-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          {/* LEFT: BRAND */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              className="rounded-lg p-2 text-brand-muted transition hover:bg-brand-bg hover:text-brand-dark md:hidden"
            >
              {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-dark text-sm font-bold text-white shadow-sm">
                LD
              </div>

              <span className="text-lg font-bold tracking-tight text-brand-dark">
                LearnDesk <span className="text-brand-primary">LMS</span>
              </span>
            </Link>
          </div>

          {/* CENTER: DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map(({ label, href, icon: Icon }) => {
              const isActive =
                href === "/" ? pathname === "/" : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-primary/10 font-semibold text-brand-primary"
                      : "text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* RIGHT: LANGUAGE, CART & AUTH */}
          <div className="flex items-center gap-2 sm:gap-3">

            <LanguageToggle />

            {/* ENROLLMENT CART */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open enrollment cart"
              className="relative flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-3.5 py-2 text-sm font-medium text-brand-dark shadow-sm transition hover:border-brand-muted/40 hover:bg-brand-card"
            >
              <ShoppingCart size={17} className="text-brand-muted" />

              <span className="hidden sm:inline">Enrollments</span>

              {hasCartItems && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-accent px-1 text-[10px] font-bold text-white">
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* AUTH */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border border-transparent px-2.5 py-1.5 transition hover:border-brand-border hover:bg-brand-bg"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary/15 text-xs font-bold uppercase text-brand-primary sm:hidden">
                    {displayName.charAt(0)}
                  </div>

                  <div className="hidden text-left sm:block">
                    <p className="max-w-32 truncate text-sm font-semibold text-brand-dark">
                      {displayName}
                    </p>
                    <p className="max-w-32 truncate text-xs text-brand-muted">
                      {user.email}
                    </p>
                  </div>

                  <ChevronDown
                    size={16}
                    className={`hidden text-brand-muted transition sm:block ${
                      isMenuOpen ? "rotate-180 text-brand-primary" : ""
                    }`}
                  />
                </button>

                {isMenuOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setIsMenuOpen(false)}
                    />

                    <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-xl">
                      <div className="border-b border-brand-border bg-brand-bg/50 px-4 py-3">
                        <p className="truncate text-sm font-semibold text-brand-dark">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          {user.email}
                        </p>
                      </div>

                      <div className="p-1.5">
                        <Link
                          href="/dashboard"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-dark transition hover:bg-brand-bg hover:text-brand-primary"
                        >
                          <LayoutDashboard size={16} />
                          My Learning Dashboard
                        </Link>

                        <Link
                          href="/dashboard/profile"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-dark transition hover:bg-brand-bg hover:text-brand-primary"
                        >
                          <User size={16} />
                          Profile & Settings
                        </Link>
                      </div>

                      <div className="border-t border-brand-border p-1.5">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-accent transition hover:bg-brand-accent/10"
                        >
                          <LogOut size={16} />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-xl bg-brand-dark px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-brand-primary"
              >
                <LogIn size={16} />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
            )}
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {isMobileNavOpen && (
          <div className="border-t border-brand-border bg-brand-card px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map(({ label, href, icon: Icon }) => {
                const isActive =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsMobileNavOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-brand-primary/10 font-semibold text-brand-primary"
                        : "text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
                    }`}
                  >
                    <Icon size={17} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        setCartItems={setCartItems}
      />
    </>
  );
}
