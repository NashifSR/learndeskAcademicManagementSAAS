
"use client";

import React from "react";

const AssetTableAlpha = ({
  assets,
  tableColumns = [],
  onSelectAsset,
  rowActionLabel,
  onRowAction,
}) => {
  if (!assets || assets.length === 0) {
    return (
      <div className="card empty-state text-sm">
        No records found.
      </div>
    );
  }

  const columns =
    tableColumns.length > 0
      ? tableColumns
      : Object.keys(assets[0]?.data || {}).map((key) => ({
          key,
          label: key.charAt(0).toUpperCase() + key.slice(1),
        }));

  return (
    <div className="table-container shadow-sm">
      <table className="table">
        <thead>
          <tr className="text-xs">
            <th>Record ID</th>

            {columns.map((col) => (
              <th
                key={col.key}
                className="truncate"
              >
                {col.label}
              </th>
            ))}

            {rowActionLabel && onRowAction && (
              <th className="text-right">
                Action
              </th>
            )}
          </tr>
        </thead>

        <tbody className="text-sm">
          {assets.map((asset) => {
            const recordId = asset.id || asset._id;
            const data = asset.data || {};

            return (
              <tr
                key={recordId}
                onClick={() => onSelectAsset?.(asset)}
                className="cursor-pointer transition"
              >
                <td className="max-w-[140px] truncate font-mono text-xs text-brand-muted">
                  {recordId
                    ? String(recordId).slice(0, 10) + "..."
                    : "—"}
                </td>

                {columns.map((col) => {
                  const value = data[col.key];

                  if (col.key === "status") {
                    const statusVal = value || "active";

                    return (
                      <td key={col.key} className="truncate">
                        <span
                          className={`badge shrink-0 gap-1.5 capitalize ${
                            statusVal === "active"
                              ? "badge-success"
                              : "badge-warning"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              statusVal === "active"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                          />
                          {statusVal}
                        </span>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={col.key}
                      className="truncate text-xs text-foreground"
                    >
                      {value !== undefined &&
                      value !== null &&
                      value !== ""
                        ? String(value)
                        : "—"}
                    </td>
                  );
                })}

                {rowActionLabel && onRowAction && (
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRowAction(asset);
                      }}
                      className="btn btn-secondary min-h-0 px-3 py-1.5 text-xs"
                    >
                      {rowActionLabel}
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AssetTableAlpha;
