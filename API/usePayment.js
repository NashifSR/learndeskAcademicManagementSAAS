
"use client";

import { useCallback, useRef, useState } from "react";
import axios from "axios";
import { PAYMENT_INIT_URL, getAuthHeaders } from "./config";

const isDev = process.env.NODE_ENV !== "production";

const PAYMENT_HISTORY_URL = PAYMENT_INIT_URL.replace(
  /\/init\/?$/,
  "/my-payments",
);

const usePayment = () => {
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState(null);
  const [historyError, setHistoryError] = useState(null);

  const inFlight = useRef(false);

  // ----------------------------------------------------------
  // Initialize payment
  // ----------------------------------------------------------

  const initPayment = useCallback(async (input = {}) => {
    if (inFlight.current) {
      throw new Error("A payment request is already in progress.");
    }

    const {
      projectId,
      purpose,
      reference,
      amount,
      currency = "BDT",
      description = "",
      items = [],
      metadata = {},
      gateway = "sslcommerz",
      customer = {},
    } = input;

    inFlight.current = true;
    setError(null);
    setLoading(true);

    try {
      if (!projectId || typeof projectId !== "string") {
        throw new Error("Project ID is required.");
      }

      if (!purpose || typeof purpose !== "string") {
        throw new Error("Payment purpose is required.");
      }

      if (
        !reference ||
        typeof reference !== "object" ||
        !reference.type ||
        !reference.id
      ) {
        throw new Error("A valid payment reference is required.");
      }

      if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        throw new Error("A valid payment amount is required.");
      }

      if (!Array.isArray(items)) {
        throw new Error("Payment items must be an array.");
      }

      const headers = await getAuthHeaders();

      const payload = {
        projectId,
        purpose,
        reference,
        amount: Math.round(amount * 100) / 100,
        currency,
        description,
        items,
        metadata,
        gateway,
        customer,
      };

      if (isDev) console.log("PAYMENT INIT REQUEST:", payload);

      const { data } = await axios.post(PAYMENT_INIT_URL, payload, {
        headers,
        timeout: 30000,
      });

      if (!data?.success || !data?.url) {
        throw new Error(data?.error || "Payment initialization failed.");
      }

      return data;
    } catch (err) {
      if (isDev) {
        console.error("PAYMENT INIT ERROR:", {
          message: err.message,
          code: err.code,
          status: err.response?.status,
          responseData: err.response?.data,
        });
      }

      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Payment initialization failed.";

      setError(message);
      throw new Error(message);
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, []);

  // ----------------------------------------------------------
  // Get complete payment history
  // ----------------------------------------------------------

  const getPaymentHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);

    try {
      if (!PAYMENT_HISTORY_URL || PAYMENT_HISTORY_URL === PAYMENT_INIT_URL) {
        throw new Error("Payment history URL is not configured correctly.");
      }

      const headers = await getAuthHeaders();

      const { data } = await axios.get(PAYMENT_HISTORY_URL, {
        headers,
        timeout: 30000,
      });

      if (!data?.success) {
        throw new Error(data?.error || "Unable to retrieve payment history.");
      }

      return Array.isArray(data.payments) ? data.payments : [];
    } catch (err) {
      if (isDev) {
        console.error("PAYMENT HISTORY ERROR:", {
          message: err.message,
          status: err.response?.status,
          responseData: err.response?.data,
        });
      }

      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Unable to retrieve payment history.";

      setHistoryError(message);
      throw new Error(message);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // ----------------------------------------------------------
  // Get payment for a specific reference
  // ----------------------------------------------------------

  const getPaymentForReference = useCallback(
    async ({ purpose, reference } = {}) => {
      if (!purpose || !reference?.type || !reference?.id) {
        throw new Error("Payment purpose and reference are required.");
      }

      setHistoryLoading(true);
      setHistoryError(null);

      try {
        if (!PAYMENT_HISTORY_URL || PAYMENT_HISTORY_URL === PAYMENT_INIT_URL) {
          throw new Error("Payment history URL is not configured correctly.");
        }

        const headers = await getAuthHeaders();

        const { data } = await axios.get(PAYMENT_HISTORY_URL, {
          headers,
          timeout: 30000,
        });

        const payments = Array.isArray(data?.payments)
          ? data.payments
          : Array.isArray(data?.data?.payments)
            ? data.data.payments
            : [];

        const matchingPayments = payments.filter((payment) => {
          return (
            payment?.purpose === purpose &&
            payment?.reference?.type === reference.type &&
            String(payment?.reference?.id) === String(reference.id)
          );
        });

        matchingPayments.sort((a, b) => {
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        });

        return matchingPayments[0] || null;
      } catch (err) {
        if (isDev) {
          console.error("PAYMENT REFERENCE HISTORY ERROR:", {
            message: err.message,
            status: err.response?.status,
            responseData: err.response?.data,
          });
        }

        const message =
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Unable to retrieve payment history.";

        setHistoryError(message);
        throw new Error(message);
      } finally {
        setHistoryLoading(false);
      }
    },
    [],
  );

  return {
    initPayment,
    getPaymentHistory,
    getPaymentForReference,
    loading,
    historyLoading,
    error,
    historyError,
  };
};

export default usePayment;
