"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";

const LoginForm = () => {
  const router = useRouter();
  const { login } = useAuth();

  const [serverError, setServerError] = useState("");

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
      password: "",
    },
  });

  const onSubmit = async (data) => {
    setServerError("");

    try {
      await login(data);

      router.push("/dashboard");
    } catch (error) {
      setServerError(
        error.message || "Unable to sign in"
      );
    }
  };

  return (
    <div className="card w-full max-w-md">

      <div className="mb-6">
        <h1 className="page-title">
          Sign in
        </h1>

        <p className="page-description">
          Enter your credentials to continue.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >

        {/* Server Error */}

        {serverError && (
          <div className="error-message rounded-lg border border-red-200 bg-red-50 px-3 py-2">
            {serverError}
          </div>
        )}

        {/* Email */}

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
            placeholder="admin@example.com"
            {...register("email", {
              required: "Email is required",
            })}
            className="input"
          />

          {errors.email && (
            <p className="error-message text-xs">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}

        <div className="form-group">
          <label
            htmlFor="password"
            className="form-label"
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="••••••••"
            {...register("password", {
              required: "Password is required",
            })}
            className="input"
          />

          {errors.password && (
            <p className="error-message text-xs">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full"
        >
          {isSubmitting
            ? "Signing in..."
            : "Sign in"}
        </button>

      </form>

    </div>
  );
};

export default LoginForm;