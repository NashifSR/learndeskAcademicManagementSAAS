"use client";

import React, { useMemo, useState } from "react";
import useAssets from "@/API/useAssets";
import {
  Megaphone,
  Plus,
  Search,
  CalendarDays,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Trash2,
  Eye,
  Pin,
} from "lucide-react";

const getToday = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900";

const Notices = () => {
  const {
    assets = [],
    loading,
    error,
    createAsset,
    deleteAsset,
  } = useAssets({
    type: "notice",
    requireAuth: true,
  });

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [selectedNotice, setSelectedNotice] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    publishDate: getToday(),
    pinned: false,
  });

  const updateForm = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      publishDate: getToday(),
      pinned: false,
    });
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!form.title.trim() || !form.content.trim()) {
      setSubmitError("Please enter a title and notice content.");
      return;
    }

    try {
      setSaving(true);
      setSubmitError("");
      setSuccess("");

      await createAsset({
        type: "notice",
        visibility: "private",
        data: {
          title: form.title.trim(),
          content: form.content.trim(),
          publishDate: form.publishDate,
          pinned: form.pinned,
          status: "published",
          createdAt: new Date().toISOString(),
        },
      });

      resetForm();
      setShowForm(false);
      setSuccess("Notice published successfully.");
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Unable to publish notice."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredNotices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...assets]
      .filter((asset) => {
        const data = asset.data || {};

        return (
          !query ||
          `${data.title || ""} ${data.content || ""}`
            .toLowerCase()
            .includes(query)
        );
      })
      .sort((a, b) => {
        const aData = a.data || {};
        const bData = b.data || {};

        if (aData.pinned !== bData.pinned) {
          return aData.pinned ? -1 : 1;
        }

        return (
          new Date(bData.publishDate || b.createdAt || 0) -
          new Date(aData.publishDate || a.createdAt || 0)
        );
      });
  }, [assets, search]);

  const handleDelete = async (notice) => {
    const confirmed = window.confirm(
      `Delete "${notice.data?.title || "this notice"}"?`
    );

    if (!confirmed) return;

    try {
      await deleteAsset(notice.id || notice._id);
      setSelectedNotice(null);
      setSuccess("Notice deleted successfully.");
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Unable to delete notice."
      );
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gray-900 p-3 text-white">
              <Megaphone size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Notices
              </h1>
              <p className="mt-1 text-xs text-gray-500">
                Create and manage institute announcements.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((value) => !value);
              setSubmitError("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-gray-800"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? "Close Form" : "Create Notice"}
          </button>
        </div>

        {/* NOTIFICATIONS */}
        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
            <CheckCircle2 size={16} />
            {success}
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="ml-auto"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {submitError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={16} />
            {submitError}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            Unable to load notices.
          </div>
        )}

        {/* CREATE NOTICE */}
        {showForm && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="mb-1 text-base font-bold text-gray-900">
              Create Notice
            </h2>
            <p className="mb-6 text-xs text-gray-500">
              Write an announcement for your institution.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700">
                  Notice Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => updateForm("title", e.target.value)}
                  placeholder="e.g. Upcoming Holiday Announcement"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700">
                  Notice Content *
                </label>
                <textarea
                  required
                  rows={6}
                  value={form.content}
                  onChange={(e) => updateForm("content", e.target.value)}
                  placeholder="Write your announcement here..."
                  className={inputClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    Publication Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.publishDate}
                    onChange={(e) =>
                      updateForm("publishDate", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 self-center text-xs font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.pinned}
                    onChange={(e) =>
                      updateForm("pinned", e.target.checked)
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  Pin this notice
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving && (
                    <Loader2 size={15} className="animate-spin" />
                  )}
                  {saving ? "Publishing..." : "Publish Notice"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* NOTICE HISTORY */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Published Notices
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                All institute announcements.
              </p>
            </div>

            <div className="relative sm:w-72">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices..."
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-gray-500">
              <Loader2 size={18} className="animate-spin" />
              Loading notices...
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="p-12 text-center">
              <Megaphone size={35} className="mx-auto text-gray-300" />
              <h3 className="mt-3 text-sm font-semibold text-gray-800">
                No notices found
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                {assets.length
                  ? "Try a different search."
                  : "Create your first institute announcement."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredNotices.map((notice) => {
                const data = notice.data || {};

                return (
                  <div
                    key={notice.id || notice._id}
                    className="flex items-start justify-between gap-4 p-5 transition hover:bg-gray-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {data.title || "Untitled notice"}
                        </h3>

                        {data.pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">
                            <Pin size={11} />
                            Pinned
                          </span>
                        )}
                      </div>

                      <p className="mt-2 line-clamp-2 whitespace-pre-line text-xs leading-5 text-gray-500">
                        {data.content}
                      </p>

                      <p className="mt-3 flex items-center gap-1 text-[11px] text-gray-400">
                        <CalendarDays size={12} />
                        {formatDate(data.publishDate)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedNotice(notice)}
                        title="View notice"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(notice)}
                        title="Delete notice"
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-[11px] text-gray-500">
            Showing {filteredNotices.length} of {assets.length} notices
          </div>
        </section>
      </div>

      {/* NOTICE DETAILS */}
      {selectedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {selectedNotice.data?.title}
                </h2>
                <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                  <CalendarDays size={13} />
                  {formatDate(selectedNotice.data?.publishDate)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-sm leading-7 text-gray-700">
              {selectedNotice.data?.content}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Notices;