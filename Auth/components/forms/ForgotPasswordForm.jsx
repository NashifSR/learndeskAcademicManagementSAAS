"use client";

import useAuth from "@/Auth/hooks/useAuth";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

const ForgotPasswordForm = () => {
  const { resetPassword } = useAuth();

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      setError("");
      setSuccess("");

      await resetPassword(data.email);

      setSuccess(
        "Password reset email sent. Check your inbox."
      );
    } catch (error) {
      console.error(error);

      switch (error?.code) {
        case "auth/user-not-found":
          setError(
            "No account was found with this email."
          );
          break;

        case "auth/invalid-email":
          setError(
            "Please enter a valid email address."
          );
          break;

        case "auth/too-many-requests":
          setError(
            "Too many attempts. Please try again later."
          );
          break;

        default:
          setError(
            error?.message ||
              "Something went wrong. Please try again."
          );
      }
    }
  };

  return (
    <div className="card w-full max-w-md">

      {/* Header */}

      <div className="mb-6">
        <h1 className="page-title">
          Reset password
        </h1>

        <p className="page-description">
          Enter your email and we'll send you a
          password reset link.
        </p>
      </div>

      {/* Error */}

      {error && (
        <div className="error-message mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
          {error}
        </div>
      )}

      {/* Success */}

      {success && (
        <div className="success-message mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          {success}
        </div>
      )}

      {/* Form */}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="form-group">
          <label
            htmlFor="email"
            className="form-label"
          >
            Email
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email", {
              required: "Email is required",
            })}
            className={`input ${
              errors.email
                ? "border-red-300 focus:border-red-500"
                : ""
            }`}
          />

          {errors.email && (
            <p className="error-message text-xs">
              {errors.email.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full"
        >
          {isSubmitting
            ? "Sending..."
            : "Send reset link"}
        </button>
      </form>

      {/* Back to Login */}

      <div className="mt-5 text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-brand-primary hover:underline"
        >
          ← Back to login
        </Link>
      </div>

    </div>
  );
};

export default ForgotPasswordForm;