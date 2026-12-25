"use client";

import { AuthContext } from "@/Auth/context/AuthContext";
import axios from "axios";
import {
  useState,
  useEffect,
  useContext,
  useCallback,
  useMemo,
  useRef,
} from "react";

import { ASSETS_API_URL, getAuthHeaders } from "./config";

// ============================================================
// HELPERS
// ============================================================

const getAssetId = (asset) => asset?.id || asset?._id || null;

const resolveVisibility = (value, fallback = "private") =>
  value === "public" || value === "private" ? value : fallback;

const normalizeAsset = (item) => {
  if (!item || typeof item !== "object") return item;

  const visibility = resolveVisibility(item.visibility, "private");

  return {
    ...item,
    id: item.id || item._id || null,
    _id: item._id || item.id || null,
    visibility,
    data: item.data || {},
  };
};

const createAssetFormData = (payload) => {
  if (typeof FormData !== "undefined" && payload instanceof FormData) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const normalizedPayload = {
      ...payload,
      ...(payload.visibility !== undefined
        ? { visibility: resolveVisibility(payload.visibility, "private") }
        : {}),
    };

    const formData = new FormData();
    formData.append("data", JSON.stringify(normalizedPayload));
    return formData;
  }

  throw new Error("Invalid asset payload provided.");
};

const safeJSONStringify = (value, fallback = "{}") => {
  try {
    return JSON.stringify(value ?? {});
  } catch {
    return fallback;
  }
};

const isNonEmptyObject = (value) =>
  Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length > 0,
  );

const normalizeGetResponse = (responseData) => {
  if (Array.isArray(responseData)) {
    return {
      items: responseData.map(normalizeAsset),
      pagination: null,
    };
  }

  if (responseData && typeof responseData === "object") {
    const items = Array.isArray(responseData.items)
      ? responseData.items
      : Array.isArray(responseData.data)
        ? responseData.data
        : [];

    return {
      items: items.map(normalizeAsset),
      pagination: responseData.pagination || null,
    };
  }

  return {
    items: [],
    pagination: null,
  };
};

const getOptionalAuthHeaders = async (hasUser) => {
  if (!hasUser) return {};
  try {
    return await getAuthHeaders();
  } catch {
    return {};
  }
};

// ============================================================
// USE ASSETS HOOK
// ============================================================

const useAssets = (options = {}) => {
  const filtersKey = safeJSONStringify(options);

  const stabilizedOptions = useMemo(
    () => (typeof options === "object" && options !== null ? options : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtersKey],
  );

  const hasQueryConfig = Boolean(
    stabilizedOptions.type ||
      stabilizedOptions.category ||
      stabilizedOptions.status ||
      stabilizedOptions.visibility ||
      isNonEmptyObject(stabilizedOptions.filters) ||
      isNonEmptyObject(stabilizedOptions.sort) ||
      isNonEmptyObject(stabilizedOptions.pagination),
  );

  const {
    type,
    autoFetch = hasQueryConfig,
    enabled = true,
    requireAuth = false,
  } = stabilizedOptions;

  const { user, loading: authLoading } = useContext(AuthContext);
  const currentUserUid = user?.uid || null;

  const [assets, setAssets] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [mutationCount, setMutationCount] = useState(0);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const requestIdRef = useRef(0);
  const mutationRequestRef = useRef(new Map());
  const isMutating = mutationCount > 0;

  const beginMutation = useCallback(() => {
    setMutationCount((count) => count + 1);
  }, []);

  const endMutation = useCallback(() => {
    setMutationCount((count) => Math.max(0, count - 1));
  }, []);

  // ==========================================================
  // GET ASSETS (Public + authenticated reads)
  // ==========================================================

  const getAssets = useCallback(
    async (runtimeFilters = {}) => {
      if (requireAuth && !currentUserUid) {
        return [];
      }

      const requestId = ++requestIdRef.current;

      try {
        setIsFetching(true);
        setError(null);

        const headers = await getOptionalAuthHeaders(Boolean(currentUserUid));

        const {
          type: configType,
          category,
          status,
          visibility,
          filters: dataFilters = {},
          sort = {},
          pagination: paginationConfig = {},
          // eslint-disable-next-line no-unused-vars
          autoFetch: _autoFetch,
          // eslint-disable-next-line no-unused-vars
          enabled: _enabled,
          // eslint-disable-next-line no-unused-vars
          requireAuth: _requireAuth,
          ...extraFilters
        } = stabilizedOptions;

        const runtimeDataFilters = runtimeFilters.filters || {};
        const runtimeSort = runtimeFilters.sort || {};
        const runtimePagination = runtimeFilters.pagination || {};

        const mergedDataFilters = {
          ...dataFilters,
          ...runtimeDataFilters,
        };

        if (
          category !== undefined &&
          category !== null &&
          mergedDataFilters["data.category"] === undefined
        ) {
          mergedDataFilters["data.category"] = category;
        }

        if (
          status !== undefined &&
          status !== null &&
          mergedDataFilters["data.status"] === undefined
        ) {
          mergedDataFilters["data.status"] = status;
        }

        const effectiveVisibility = runtimeFilters.visibility ?? visibility;

        const mergedSort = { ...sort, ...runtimeSort };
        const mergedPagination = {
          ...paginationConfig,
          ...runtimePagination,
        };

        const params = {
          ...extraFilters,
          ...Object.fromEntries(
            Object.entries(runtimeFilters).filter(
              ([key]) =>
                ![
                  "filters",
                  "sort",
                  "pagination",
                  "type",
                  "visibility",
                  "autoFetch",
                  "enabled",
                  "requireAuth",
                ].includes(key),
            ),
          ),
          ...(configType && { type: configType }),
          ...(effectiveVisibility && { visibility: effectiveVisibility }),
        };

        if (isNonEmptyObject(mergedDataFilters)) {
          params.filters = safeJSONStringify(mergedDataFilters);
        }

        if (isNonEmptyObject(mergedSort)) {
          params.sort = safeJSONStringify(mergedSort);
        }

        if (isNonEmptyObject(mergedPagination)) {
          params.pagination = safeJSONStringify(mergedPagination);
        }

        const response = await axios.get(ASSETS_API_URL, {
          params,
          headers,
        });

        const result = normalizeGetResponse(response.data);

        if (requestId === requestIdRef.current) {
          setAssets(result.items);
          setPagination(result.pagination);
        }

        return result.items;
      } catch (err) {
        console.error("GET ASSETS ERROR:", err);
        if (requestId === requestIdRef.current) {
          setError(err);
        }
        throw err;
      } finally {
        if (requestId === requestIdRef.current) {
          setIsFetching(false);
        }
      }
    },
    [stabilizedOptions, requireAuth, currentUserUid],
  );

  // ==========================================================
  // CREATE ASSET
  // ==========================================================

  const createAsset = useCallback(
    async (payload) => {
      if (!currentUserUid) {
        throw new Error("Authentication required. Please sign in.");
      }

      try {
        const formData = createAssetFormData(payload);

        beginMutation();
        setError(null);

        const headers = await getAuthHeaders();

        const response = await axios.post(ASSETS_API_URL, formData, {
          headers,
        });

        const newAsset = normalizeAsset(response.data);

        const hasListConfig =
          isNonEmptyObject(stabilizedOptions.filters) ||
          isNonEmptyObject(stabilizedOptions.sort) ||
          isNonEmptyObject(stabilizedOptions.pagination) ||
          (stabilizedOptions.category !== undefined &&
            stabilizedOptions.category !== null) ||
          (stabilizedOptions.status !== undefined &&
            stabilizedOptions.status !== null) ||
          Boolean(stabilizedOptions.visibility);

        const matchesType = !type || type === "all" || newAsset?.type === type;

        if (!hasListConfig && matchesType) {
          setAssets((previous) => [newAsset, ...previous]);
        } else if (autoFetch && enabled) {
          getAssets().catch(() => {});
        }

        return newAsset;
      } catch (err) {
        console.error("CREATE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        endMutation();
      }
    },
    [
      currentUserUid,
      type,
      autoFetch,
      enabled,
      stabilizedOptions,
      getAssets,
      beginMutation,
      endMutation,
    ],
  );

  // ==========================================================
  // UPDATE ASSET
  // ==========================================================

  const updateAsset = useCallback(
    async (id, payload) => {
      if (!currentUserUid) {
        throw new Error("Authentication required. Please sign in.");
      }

      if (!id) {
        throw new Error("Asset ID is required.");
      }

      const assetKey = String(id);
      const mutationSeq = (mutationRequestRef.current.get(assetKey) || 0) + 1;
      mutationRequestRef.current.set(assetKey, mutationSeq);

      try {
        const formData = createAssetFormData(payload);

        beginMutation();
        setError(null);

        const headers = await getAuthHeaders();

        const response = await axios.patch(
          `${ASSETS_API_URL}/${encodeURIComponent(id)}`,
          formData,
          { headers },
        );

        const updatedAsset = normalizeAsset(response.data);

        if (mutationRequestRef.current.get(assetKey) === mutationSeq) {
          setAssets((previous) => {
            const exists = previous.some(
              (item) => String(getAssetId(item)) === assetKey,
            );
            if (!exists) return previous;
            return previous.map((item) =>
              String(getAssetId(item)) === assetKey ? updatedAsset : item,
            );
          });
        }

        return updatedAsset;
      } catch (err) {
        console.error("UPDATE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        endMutation();
      }
    },
    [currentUserUid, beginMutation, endMutation],
  );

  // ==========================================================
  // DELETE ASSET
  // ==========================================================

  const deleteAsset = useCallback(
    async (id) => {
      if (!currentUserUid) {
        throw new Error("Authentication required. Please sign in.");
      }

      if (!id) {
        throw new Error("Asset ID is required.");
      }

      const assetKey = String(id);
      const mutationSeq = (mutationRequestRef.current.get(assetKey) || 0) + 1;
      mutationRequestRef.current.set(assetKey, mutationSeq);

      try {
        beginMutation();
        setError(null);

        const headers = await getAuthHeaders();

        await axios.delete(`${ASSETS_API_URL}/${encodeURIComponent(id)}`, {
          headers,
        });

        if (mutationRequestRef.current.get(assetKey) === mutationSeq) {
          setAssets((previous) =>
            previous.filter((item) => String(getAssetId(item)) !== assetKey),
          );
        }

        return true;
      } catch (err) {
        console.error("DELETE ASSET ERROR:", err);
        setError(err);
        throw err;
      } finally {
        endMutation();
      }
    },
    [currentUserUid, beginMutation, endMutation],
  );

  // ==========================================================
  // INITIAL FETCH
  // ==========================================================

  useEffect(() => {
    if (authLoading || !enabled || !autoFetch) return;
    if (requireAuth && !currentUserUid) return;

    getAssets().catch(() => {
      // Error is already stored in hook state.
    });
  }, [authLoading, enabled, autoFetch, requireAuth, currentUserUid, getAssets]);

  return {
    assets,
    loading: isFetching || isMutating || authLoading,
    isFetching,
    isMutating,
    error,
    pagination,
    getAssets,
    createAsset,
    updateAsset,
    deleteAsset,
  };
};

export default useAssets;