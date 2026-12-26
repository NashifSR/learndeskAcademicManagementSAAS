"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Optionally log the error to an error reporting service
    console.error("Dashboard Error:", error);
  }, [error]);

  return (
    <div className="page-container flex min-h-[80vh] flex-col items-center justify-center text-center">
      <div className="card flex max-w-md flex-col items-center p-8">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <AlertTriangle size={32} />
        </div>

        <h2 className="page-title">
          Something went wrong!
        </h2>
        <p className="page-description mt-2">
          An unexpected error occurred while loading this section of the portal. You can try reloading or return to the dashboard.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {/* Attempt to recover by trying to re-render the segment */}
          <button
            onClick={() => reset()}
            className="btn btn-primary"
          >
            <RefreshCw size={16} />
            Try again
          </button>

          <Link
            href="/dashboard"
            className="btn btn-secondary"
          >
            <Home size={16} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}