"use client";

import React, { useMemo } from "react";
import AssetManager from "@/API/ui/AssetManager";

const SubscriptionPlans = () => {
  // Define columns to display your SaaS packages catalog
  const columns = useMemo(
    () => [
      { key: "name", label: "Plan Name" },
      { key: "price", label: "Monthly Price (BDT)" },
      { key: "clientLimit", label: "Subscriber Limit" },
      { key: "description", label: "Features & Description" },
      { key: "status", label: "Availability" },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6 bg-brand-bg min-h-screen">
      {/* Page Header */}
      <div className="bg-brand-card p-6 rounded-xl shadow-sm border border-brand-border">
        <h1 className="text-2xl font-bold tracking-tight text-brand-dark">
          Subscription Plans Catalog
        </h1>
        <p className="text-sm text-brand-muted mt-1">
          Explore available software tiers, subscriber scaling limits, and developer pricing plans.
        </p>
      </div>

      {/* Data Table Display */}
      <div className="bg-brand-card p-6 rounded-xl shadow-sm border border-brand-border">
        <AssetManager
          type="package"
          title="Available Platform Tiers"
          tableColumns={columns}
        />
      </div>
    </div>
  );
};

export default SubscriptionPlans;