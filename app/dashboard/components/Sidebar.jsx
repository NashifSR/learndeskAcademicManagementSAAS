
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  LogOut,
  ChevronRight,
  GraduationCap,
  Menu,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";
import useAssets from "@/API/useAssets";

import superAdminSidebar, { ROLES } from "./sidebarconfig/superAdmin";

const PROFILE_STORAGE_KEYS = [
  "active_business_profile_id",
  "leandesk:active_business_profile_id",
];

const DEVELOPER_EMAIL = "sr.nashif@gmail.com";

const normalizeRoleKey = (role) => {
  if (!role) return ROLES.GUEST;
  const key = String(role).toLowerCase().trim();
  return key || ROLES.GUEST;
};

const isLinkActive = (pathname, href) => {
  if (typeof href !== "string") return false;

  const clean = href.replace(/\/+$/, "") || "/";

  if (clean === "/dashboard") {
    return pathname === clean;
  }

  return pathname === clean || pathname.startsWith(`${clean}/`);
};

const readStoredProfileId = () => {
  if (typeof window === "undefined") return null;

  for (const key of PROFILE_STORAGE_KEYS) {
    try {
      const value = window.localStorage.getItem(key);
      if (value && value.trim()) return value.trim();
    } catch {
      /* ignore storage errors */
    }
  }

  return null;
};

const getBusinessHeader = (businessProfile) => {
  if (!businessProfile) {
    return {
      name: "LearnDesk",
      identifier: null,
    };
  }

  const data =
    businessProfile.data && typeof businessProfile.data === "object"
      ? businessProfile.data
      : businessProfile;

  const name =
    data.companyName ||
    data.institutionName ||
    data.name ||
    data.businessName ||
    "LearnDesk";

  const identifier =
    businessProfile.identifier ||
    data.identifier ||
    businessProfile.id ||
    businessProfile._id ||
    null;

  return { name, identifier };
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [storedProfileId, setStoredProfileId] = useState(null);
  const [showInactivePages, setShowInactivePages] = useState(false);

  const isDeveloperAccount =
    user?.email?.trim().toLowerCase() === DEVELOPER_EMAIL;

  useEffect(() => {
    setStoredProfileId(readStoredProfileId());
  }, [pathname]);

  // ----------------------------------------------------------
  // USER PROFILE
  // ----------------------------------------------------------

  const { assets: userProfiles = [], loading: profilesLoading } = useAssets({
    type: "user_profile",
    requireAuth: Boolean(user?.uid),
    autoFetch: Boolean(user?.uid),
    filters: user?.uid ? { "data.uid": user.uid } : undefined,
  });

  // ----------------------------------------------------------
  // BUSINESS PROFILES
  // ----------------------------------------------------------

  const { assets: businessProfiles = [] } = useAssets({
    type: "business_profile",
    requireAuth: Boolean(user?.uid),
    autoFetch: Boolean(user?.uid),
  });

  const userProfile = useMemo(() => {
    if (!Array.isArray(userProfiles) || userProfiles.length === 0) return null;
    if (!user?.uid) return userProfiles[0];

    return (
      userProfiles.find(
        (item) =>
          item?.data?.uid === user.uid ||
          item?.ownerUid === user.uid ||
          item?.uid === user.uid,
      ) || userProfiles[0]
    );
  }, [userProfiles, user?.uid]);

  const profileData = userProfile?.data || {};

  const activeBusinessProfile = useMemo(() => {
    if (!Array.isArray(businessProfiles) || businessProfiles.length === 0) {
      return null;
    }

    const preferredId =
      storedProfileId ||
      profileData.businessProfileId ||
      profileData.businessId ||
      null;

    if (preferredId) {
      const matched = businessProfiles.find((item) => {
        const candidates = [
          item?.identifier,
          item?.data?.identifier,
          item?.id,
          item?._id,
          item?.assetId,
        ]
          .filter(Boolean)
          .map(String);

        return candidates.includes(String(preferredId));
      });

      if (matched) return matched;
    }

    if (user?.uid) {
      const owned = businessProfiles.find(
        (item) =>
          item?.ownerId === user.uid ||
          item?.ownerUid === user.uid ||
          item?.data?.ownerId === user.uid,
      );

      if (owned) return owned;
    }

    return businessProfiles[0];
  }, [businessProfiles, storedProfileId, profileData, user?.uid]);

  const businessHeader = useMemo(
    () => getBusinessHeader(activeBusinessProfile),
    [activeBusinessProfile],
  );

  const normalizedRole = normalizeRoleKey(
    profileData.activeRole || (user ? ROLES.SUPER_ADMIN : ROLES.GUEST),
  );

  // ----------------------------------------------------------
  // SIDEBAR NAVIGATION
  // ----------------------------------------------------------

  const visibleSections = useMemo(() => {
    if (!Array.isArray(superAdminSidebar)) return [];

    return superAdminSidebar
      .filter(
        (section) =>
          showInactivePages || section.active !== false,
      )
      .map((section) => ({
        ...section,
        items: (section.items || []).filter(
          (item) => showInactivePages || item.active !== false,
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [showInactivePages]);

  // ----------------------------------------------------------
  // USER DISPLAY
  // ----------------------------------------------------------

  const displayName =
    profileData.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Guest";

  const photoURL =
    typeof profileData.photoURL === "string"
      ? profileData.photoURL.trim()
      : profileData.photoURL?.secure_url ||
        profileData.photoURL?.url ||
        user?.photoURL ||
        "";

  const initial = displayName.charAt(0).toUpperCase();

  // ----------------------------------------------------------
  // EFFECTS
  // ----------------------------------------------------------

  useEffect(() => {
    setImageError(false);
  }, [photoURL]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isDeveloperAccount) {
      setShowInactivePages(false);
    }
  }, [isDeveloperAccount]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // ----------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------

  const handleLogout = async () => {
    try {
      if (logout) await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // ----------------------------------------------------------
  // SHARED SIDEBAR CONTENT
  // ----------------------------------------------------------

  const content = (
    <>
      {/* BRANDING + BUSINESS HEADER */}
      <div className="shrink-0 border-b border-brand-border px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white shadow-sm">
              <GraduationCap size={19} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight text-brand-dark">
                {businessHeader.name}
              </p>

              <p className="mt-0.5 truncate font-mono text-[11px] text-brand-muted">
                {businessHeader.identifier || "No identifier"}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg lg:hidden"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav
        aria-label="Main navigation"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-3"
      >
        {visibleSections.map((section, sectionIdx) => {
          const SectionIcon = section.icon;

          return (
            <div
              key={`${section.id || section.label}-${sectionIdx}`}
              className="mb-4 last:mb-0"
            >
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-brand-muted">
                {SectionIcon && (
                  <SectionIcon size={12} className="shrink-0" />
                )}

                <span className="truncate">{section.label}</span>
              </div>

              <ul className="space-y-0.5">
                {section.items.map((item, itemIdx) => {
                  const Icon = item.icon;
                  const active = isLinkActive(pathname, item.href);
                  const inactive = item.active === false;

                  return (
                    <li
                      key={`${section.id || section.label}-${item.href || item.label}-${itemIdx}`}
                    >
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                          active
                            ? "bg-brand-dark text-white"
                            : inactive
                              ? "text-brand-muted/70 hover:bg-amber-50 hover:text-amber-700"
                              : "text-foreground hover:bg-brand-bg"
                        }`}
                      >
                        {Icon && (
                          <Icon
                            size={15}
                            strokeWidth={active ? 2.2 : 1.8}
                            className={
                              active
                                ? "shrink-0 text-white"
                                : inactive
                                  ? "shrink-0 text-amber-500"
                                  : "shrink-0 text-brand-muted"
                            }
                          />
                        )}

                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>

                        {inactive && (
                          <span className="badge badge-warning shrink-0 px-1.5 py-0.5 text-[9px] uppercase tracking-wide">
                            Inactive
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* USER PROFILE */}
      <div className="shrink-0 border-t border-brand-border p-3">
        <Link
          href="/dashboard/profile"
          className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-brand-bg"
        >
          {photoURL && !imageError ? (
            <Image
              src={photoURL}
              alt={displayName}
              width={36}
              height={36}
              onError={() => setImageError(true)}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-brand-border"
              unoptimized
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-dark text-sm font-semibold text-white">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-brand-dark">
              {displayName}
            </p>

            <p className="truncate text-xs text-brand-muted">
              {normalizedRole}
            </p>
          </div>

          <ChevronRight
            size={15}
            className="shrink-0 text-brand-muted/60 transition group-hover:translate-x-0.5 group-hover:text-brand-muted"
          />
        </Link>

        {/* DEVELOPER-ONLY INACTIVE PAGE TOGGLE */}
        {isDeveloperAccount && (
          <button
            type="button"
            onClick={() => setShowInactivePages((prev) => !prev)}
            aria-pressed={showInactivePages}
            className={`mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[12px] font-medium transition-colors ${
              showInactivePages
                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                : "text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
            }`}
          >
            {showInactivePages ? (
              <EyeOff size={15} />
            ) : (
              <Eye size={15} />
            )}

            <span>
              {showInactivePages
                ? "Hide inactive pages"
                : "Show inactive pages"}
            </span>

            <span className="ml-auto text-[10px]">
              {showInactivePages ? "ON" : "OFF"}
            </span>
          </button>
        )}

        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-brand-muted transition-colors hover:bg-brand-accent/10 hover:text-brand-accent"
          >
            <LogOut size={16} />
            Sign out
          </button>
        )}
      </div>
    </>
  );

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (user && profilesLoading) {
    return (
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 items-center justify-center border-r border-brand-border bg-brand-card lg:flex">
        <div className="text-xs text-brand-muted">
          Loading navigation...
        </div>
      </aside>
    );
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col self-start border-r border-brand-border bg-brand-card lg:flex">
        {content}
      </aside>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        aria-expanded={mobileOpen}
        className="fixed left-3 top-3 z-40 rounded-lg border border-brand-border bg-brand-card p-2 text-foreground shadow-sm lg:hidden"
      >
        <Menu size={18} />
      </button>

      {/* MOBILE BACKDROP */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-brand-dark/40 backdrop-blur-sm transition-opacity lg:hidden ${
          mobileOpen
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* MOBILE DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[88vw] flex-col bg-brand-card shadow-xl transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {content}
      </aside>
    </>
  );
};

export default Sidebar;
