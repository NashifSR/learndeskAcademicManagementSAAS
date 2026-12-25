
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Globe,
  Newspaper,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
  Clock,
  TrendingUp,
  Zap,
  ChevronLeft,
  ChevronRight,
  Radio,
} from "lucide-react";

// Change this if your backend runs on another domain.
// Example: "http://localhost:5000"
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

const API = `${API_BASE}/api/forex-news`;

const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "NZD"];

const CATEGORIES = [
  "interest_rates",
  "inflation",
  "employment",
  "gdp_growth",
  "central_bank",
  "geopolitics",
  "energy_commodities",
  "trade",
  "politics",
];

const IMPACTS = ["high", "medium", "low"];
const SENTIMENTS = ["positive", "negative", "neutral"];

const label = (value = "") =>
  String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const getArticles = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.articles)) return result.articles;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.data?.articles)) return result.data.articles;
  return [];
};

const getErrorMessage = (error) =>
  error instanceof Error ? error.message : "Something went wrong.";

const formatDate = (date) => {
  if (!date) return "Unknown date";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return parsed.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const timeAgo = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();
  if (Number.isNaN(timestamp)) return "";

  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;

  return `${Math.floor(seconds / 86400)}d ago`;
};

const getImpactClass = (impact) => {
  switch (String(impact || "").toLowerCase()) {
    case "high":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    case "medium":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "low":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    default:
      return "bg-gray-500/10 text-gray-400 border-gray-500/20";
  }
};

const getSentimentClass = (sentiment) => {
  switch (String(sentiment || "").toLowerCase()) {
    case "positive":
      return "text-emerald-400";
    case "negative":
      return "text-red-400";
    default:
      return "text-gray-400";
  }
};

const getCurrencyList = (article) => {
  if (Array.isArray(article?.currencies)) return article.currencies;
  if (article?.currency) return [article.currency];
  return [];
};

const StatCard = ({ title, value, description, icon: Icon, color }) => (
  <div className="rounded-xl border border-white/10 bg-[#151a23] p-4">
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-400">{title}</p>
      <div className={`rounded-lg p-2 ${color}`}>
        <Icon size={18} />
      </div>
    </div>
    <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    <p className="mt-1 text-xs text-gray-500">{description}</p>
  </div>
);

const FilterSelect = ({ value, onChange, options, placeholder }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="min-w-0 rounded-lg border border-white/10 bg-[#151a23] px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-blue-500"
  >
    <option value="">{placeholder}</option>
    {options.map((option) => (
      <option key={option} value={option}>
        {label(option)}
      </option>
    ))}
  </select>
);

const ForexNews = () => {
  const [articles, setArticles] = useState([]);
  const [stats, setStats] = useState(null);
  const [collector, setCollector] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [currency, setCurrency] = useState("");
  const [category, setCategory] = useState("");
  const [impact, setImpact] = useState("");
  const [sentiment, setSentiment] = useState("");
  const [source, setSource] = useState("");

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalArticles, setTotalArticles] = useState(0);

  const [selectedArticle, setSelectedArticle] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [availableSources, setAvailableSources] = useState([]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();

    if (search.trim()) params.set("search", search.trim());
    if (currency) params.set("currency", currency);
    if (category) params.set("category", category);
    if (impact) params.set("impact", impact);
    if (sentiment) params.set("sentiment", sentiment);
    if (source) params.set("source", source);

    params.set("page", String(page));
    params.set("limit", String(limit));

    return params.toString();
  }, [search, currency, category, impact, sentiment, source, page, limit]);

  const fetchDashboard = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const [newsResponse, statsResponse, statusResponse, filtersResponse] =
        await Promise.all([
          fetch(`${API}/news?${queryString}`, { cache: "no-store" }),
          fetch(`${API}/stats`, { cache: "no-store" }),
          fetch(`${API}/status`, { cache: "no-store" }),
          fetch(`${API}/filters`, { cache: "no-store" }),
        ]);

      if (!newsResponse.ok) {
        throw new Error(`News API returned ${newsResponse.status}`);
      }

      const newsData = await newsResponse.json();
      const statsData = statsResponse.ok ? await statsResponse.json() : null;
      const statusData = statusResponse.ok ? await statusResponse.json() : null;
      const filtersData = filtersResponse.ok
        ? await filtersResponse.json()
        : null;

      const news = getArticles(newsData);

      setArticles(news);
      setStats(statsData);
      setCollector(statusData);

      const pagination =
        newsData?.pagination ||
        newsData?.data?.pagination ||
        newsData?.meta ||
        {};

      setTotalArticles(
        pagination.total ??
          pagination.totalArticles ??
          newsData?.total ??
          news.length
      );

      setTotalPages(
        pagination.totalPages ??
          Math.max(
            1,
            Math.ceil(
              (pagination.total ?? newsData?.total ?? news.length) / limit
            )
          )
      );

      const sources =
        filtersData?.sources ||
        filtersData?.data?.sources ||
        [];

      if (Array.isArray(sources)) setAvailableSources(sources);

      setLastUpdated(new Date());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [queryString, limit]);

  // Fetch when filters or page changes.
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchDashboard();
    }, 300);

    return () => clearTimeout(timeout);
  }, [fetchDashboard]);

  // Automatically refresh every 60 seconds.
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboard(true);
    }, 60000);

    return () => clearInterval(interval);
  }, [fetchDashboard]);

  // Reset to first page when filters change.
  useEffect(() => {
    setPage(1);
  }, [currency, category, impact, sentiment, source, search]);

  const resetFilters = () => {
    setSearch("");
    setCurrency("");
    setCategory("");
    setImpact("");
    setSentiment("");
    setSource("");
    setPage(1);
  };

  const statValue = (...keys) => {
    for (const key of keys) {
      const value = stats?.[key] ?? stats?.data?.[key];
      if (value !== undefined && value !== null) return value;
    }
    return null;
  };

  const totalCount =
    statValue("totalArticles", "total", "articlesCount", "count") ??
    totalArticles;

  const highImpactCount =
    statValue("highImpact", "highImpactArticles", "high") ??
    articles.filter((item) => item.impactLevel === "high").length;

  const currencyCount =
    statValue("currenciesCovered", "currencyCount") ??
    new Set(articles.flatMap(getCurrencyList)).size;

  const isCollectorRunning =
    collector?.isRunning ??
    collector?.running ??
    collector?.collectorRunning ??
    null;

  const selectedSource = selectedArticle?.source || "Unknown source";

  return (
    <div className="min-h-screen bg-[#0c1017] text-gray-200">
      <div className="mx-auto max-w-[1600px] space-y-6 p-4 md:p-6 lg:p-8">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-blue-400">
              <Activity size={18} />
              <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                Market Intelligence
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Forex News
            </h1>

            <p className="mt-1 text-sm text-gray-400">
              Monitor global economic news and currency-related events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#151a23] px-3 py-2 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  isCollectorRunning === false
                    ? "bg-red-500"
                    : isCollectorRunning === true
                    ? "animate-pulse bg-emerald-500"
                    : "bg-gray-500"
                }`}
              />
              <span className="text-gray-300">
                {isCollectorRunning === true
                  ? "Collector running"
                  : isCollectorRunning === false
                  ? "Collector stopped"
                  : "Collector status unknown"}
              </span>
            </div>

            <button
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total collected"
            value={Number(totalCount).toLocaleString()}
            description="Articles in your database"
            icon={Newspaper}
            color="bg-blue-500/10 text-blue-400"
          />

          <StatCard
            title="High impact"
            value={Number(highImpactCount).toLocaleString()}
            description="Articles classified as high impact"
            icon={Zap}
            color="bg-red-500/10 text-red-400"
          />

          <StatCard
            title="Currencies covered"
            value={currencyCount}
            description="Currencies represented in the feed"
            icon={Globe}
            color="bg-emerald-500/10 text-emerald-400"
          />

          <StatCard
            title="Current page"
            value={`${page} / ${totalPages}`}
            description={`${articles.length} articles displayed`}
            icon={Activity}
            color="bg-purple-500/10 text-purple-400"
          />
        </div>

        {/* FILTERS */}
        <div className="rounded-xl border border-white/10 bg-[#151a23] p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={17} className="text-blue-400" />
              <h2 className="font-semibold text-white">News filters</h2>
            </div>

            <button
              onClick={resetFilters}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              Reset filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <div className="relative xl:col-span-2">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search news..."
                className="w-full rounded-lg border border-white/10 bg-[#0c1017] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
              />
            </div>

            <FilterSelect
              value={currency}
              onChange={setCurrency}
              options={CURRENCIES}
              placeholder="All currencies"
            />

            <FilterSelect
              value={category}
              onChange={setCategory}
              options={CATEGORIES}
              placeholder="All categories"
            />

            <FilterSelect
              value={impact}
              onChange={setImpact}
              options={IMPACTS}
              placeholder="All impact levels"
            />

            <FilterSelect
              value={sentiment}
              onChange={setSentiment}
              options={SENTIMENTS}
              placeholder="All sentiment"
            />
          </div>

          {availableSources.length > 0 && (
            <div className="mt-3">
              <FilterSelect
                value={source}
                onChange={setSource}
                options={availableSources}
                placeholder="All sources"
              />
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span>Active filters:</span>

            {[
              currency,
              category,
              impact,
              sentiment,
              source,
              search ? `Search: ${search}` : "",
            ]
              .filter(Boolean)
              .map((item) => (
                <span
                  key={item}
                  className="rounded-md bg-blue-500/10 px-2 py-1 text-blue-300"
                >
                  {label(item)}
                </span>
              ))}

            {!currency &&
              !category &&
              !impact &&
              !sentiment &&
              !source &&
              !search && <span>None</span>}
          </div>
        </div>

        {/* NEWS SECTION */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">Latest news</h2>
              <p className="mt-1 text-xs text-gray-500">
                {totalArticles.toLocaleString()} matching articles
                {lastUpdated && ` · Updated ${timeAgo(lastUpdated)}`}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Radio size={14} className="text-emerald-400" />
              Auto-refresh: 60 seconds
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Unable to load Forex news</p>
                <p className="mt-1">{error}</p>
                <p className="mt-1 text-xs text-red-300/70">
                  Check your backend URL and make sure the Forex News API is running.
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <RefreshCw
                  size={28}
                  className="mx-auto animate-spin text-blue-400"
                />
                <p className="mt-3 text-sm text-gray-400">
                  Loading Forex news...
                </p>
              </div>
            </div>
          ) : articles.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#151a23] px-4 py-16 text-center">
              <Newspaper size={38} className="mx-auto text-gray-600" />
              <h3 className="mt-4 font-semibold text-white">
                No news articles found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your filters or wait for the collector to fetch more news.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-500"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {articles.map((article, index) => {
                const currencies = getCurrencyList(article);
                const articleId = article.id || article._id || index;

                return (
                  <article
                    key={articleId}
                    onClick={() => setSelectedArticle(article)}
                    className="group cursor-pointer rounded-xl border border-white/10 bg-[#151a23] p-4 transition hover:border-blue-500/40 hover:bg-[#19212d] md:p-5"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md border px-2 py-1 text-[10px] font-bold uppercase ${getImpactClass(
                              article.impactLevel
                            )}`}
                          >
                            {article.impactLevel || "Unclassified"} impact
                          </span>

                          {article.category && (
                            <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-gray-400">
                              {label(article.category)}
                            </span>
                          )}

                          {currencies.map((code) => (
                            <span
                              key={code}
                              className="rounded-md bg-blue-500/10 px-2 py-1 text-[10px] font-semibold text-blue-300"
                            >
                              {code}
                            </span>
                          ))}
                        </div>

                        <h3 className="text-base font-semibold leading-relaxed text-white transition group-hover:text-blue-300 md:text-lg">
                          {article.title || "Untitled article"}
                        </h3>

                        {article.description && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-400">
                            {article.description}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Globe size={13} />
                            {article.source || article.domain || "Unknown source"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {timeAgo(article.publishedAt)}
                          </span>

                          <span>{formatDate(article.publishedAt)}</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-row items-center gap-3 md:flex-col md:items-end">
                        <div
                          className={`flex items-center gap-1 text-xs font-semibold ${getSentimentClass(
                            article.sentiment
                          )}`}
                        >
                          {article.sentiment === "positive" ? (
                            <ArrowUp size={14} />
                          ) : article.sentiment === "negative" ? (
                            <ArrowDown size={14} />
                          ) : null}
                          {label(article.sentiment || "Unknown")}
                        </div>

                        {typeof article.impactScore === "number" && (
                          <span className="text-xs text-gray-500">
                            Score: {article.impactScore}
                          </span>
                        )}

                        <span className="text-xs text-blue-400 transition group-hover:translate-x-1">
                          View details →
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* PAGINATION */}
          {!loading && articles.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#151a23] p-4">
              <p className="text-xs text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* COLLECTOR INFORMATION */}
        <div className="rounded-xl border border-white/10 bg-[#151a23] p-4">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-blue-400" />
            <h3 className="font-semibold text-white">Collector information</h3>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className="mt-1 text-gray-200">
                {isCollectorRunning === true
                  ? "Running"
                  : isCollectorRunning === false
                  ? "Stopped"
                  : "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Last collection</p>
              <p className="mt-1 text-gray-200">
                {formatDate(
                  collector?.lastRun ||
                    collector?.lastCollectedAt ||
                    collector?.lastCollection
                )}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Last dashboard refresh</p>
              <p className="mt-1 text-gray-200">
                {lastUpdated ? formatDate(lastUpdated) : "Not available"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ARTICLE DETAIL MODAL */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151a23] p-5 shadow-2xl md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                Article details
              </span>

              <button
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <span
                className={`rounded-md border px-2 py-1 text-xs font-bold uppercase ${getImpactClass(
                  selectedArticle.impactLevel
                )}`}
              >
                {selectedArticle.impactLevel || "Unknown"} impact
              </span>

              {getCurrencyList(selectedArticle).map((code) => (
                <span
                  key={code}
                  className="rounded-md bg-blue-500/10 px-2 py-1 text-xs text-blue-300"
                >
                  {code}
                </span>
              ))}
            </div>

            <h2 className="text-xl font-bold leading-relaxed text-white md:text-2xl">
              {selectedArticle.title}
            </h2>

            <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
              <span>{selectedSource}</span>
              <span>•</span>
              <span>{formatDate(selectedArticle.publishedAt)}</span>
            </div>

            <div className="my-6 border-t border-white/10" />

            <h3 className="mb-2 text-sm font-semibold text-gray-300">
              Description
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-400">
              {selectedArticle.description || "No description available."}
            </p>

            <div className="my-6 border-t border-white/10" />

            <h3 className="mb-3 text-sm font-semibold text-gray-300">
              Classification
            </h3>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-gray-500">Category</p>
                <p className="mt-1 text-sm text-white">
                  {label(selectedArticle.category || "Unknown")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Sentiment</p>
                <p
                  className={`mt-1 text-sm ${getSentimentClass(
                    selectedArticle.sentiment
                  )}`}
                >
                  {label(selectedArticle.sentiment || "Unknown")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Impact score</p>
                <p className="mt-1 text-sm text-white">
                  {selectedArticle.impactScore ?? "N/A"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Source type</p>
                <p className="mt-1 text-sm text-white">
                  {label(selectedArticle.sourceType || "Unknown")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Language</p>
                <p className="mt-1 text-sm text-white">
                  {selectedArticle.language || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Domain</p>
                <p className="mt-1 break-all text-sm text-white">
                  {selectedArticle.domain || "Unknown"}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              {selectedArticle.url && (
                <a
                  href={selectedArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
                >
                  Read original article
                  <ExternalLink size={15} />
                </a>
              )}

              <button
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForexNews;
