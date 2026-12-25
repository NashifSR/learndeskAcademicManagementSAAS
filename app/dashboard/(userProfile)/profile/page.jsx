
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
      <main className="p-6">
        <div className="flex justify-center py-20 text-sm text-zinc-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="p-6">
        Please sign in to view your account.
      </main>
    );
  }

  const displayName =
    user.displayName || user.email?.split("@")[0] || "User";

  return (
    <main className="min-h-screen bg-zinc-50 p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">
            My Account
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Your account information.
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="flex items-center gap-4 p-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-xl font-semibold text-zinc-500">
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
              <h2 className="text-xl font-semibold text-zinc-900">
                {displayName}
              </h2>
              <p className="text-sm text-zinc-500">
                {user.email}
              </p>
            </div>
          </div>

          <div className="divide-y divide-zinc-100 border-t border-zinc-100">
            <div className="flex items-center gap-3 p-5">
              <User size={18} className="text-zinc-400" />
              <div>
                <p className="text-xs text-zinc-400">Display Name</p>
                <p className="text-sm text-zinc-800">
                  {user.displayName || "Not set"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-5">
              <Mail size={18} className="text-zinc-400" />
              <div>
                <p className="text-xs text-zinc-400">Email Address</p>
                <p className="text-sm text-zinc-800">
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
