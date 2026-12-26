
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { User, Mail, Loader2 } from "lucide-react";

import { auth } from "@/Auth/lib/firebase";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <main className="page-container">
        <div className="empty-state flex items-center justify-center py-20 text-sm">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="page-container">
        <div className="card empty-state">
          Please sign in to view your account.
        </div>
      </main>
    );
  }

  const displayName =
    user.displayName || user.email?.split("@")[0] || "User";

  return (
    <main className="page-container min-h-screen bg-brand-bg">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="page-header mb-0">
          <div>
            <h1 className="page-title">
              My Account
            </h1>
            <p className="page-description">
              Your account information.
            </p>
          </div>
        </div>

        <section className="card overflow-hidden p-0">
          <div className="flex items-center gap-4 p-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-bg text-xl font-semibold text-brand-muted">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-brand-dark">
                {displayName}
              </h2>
              <p className="text-sm text-brand-muted">
                {user.email}
              </p>
            </div>
          </div>

          <div className="divide-y divide-brand-border border-t border-brand-border">
            <div className="flex items-center gap-3 p-5">
              <User size={18} className="text-brand-muted" />
              <div>
                <p className="text-xs text-brand-muted">Display Name</p>
                <p className="text-sm text-foreground">
                  {user.displayName || "Not set"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-5">
              <Mail size={18} className="text-brand-muted" />
              <div>
                <p className="text-xs text-brand-muted">Email Address</p>
                <p className="text-sm text-foreground">
                  {user.email || "Not available"}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Profile;
