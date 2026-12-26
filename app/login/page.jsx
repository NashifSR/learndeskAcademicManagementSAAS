
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import useAuth from "@/Auth/hooks/useAuth";

const LoginPage = () => {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();

  const [error, setError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const isLoading = isSubmitting || isGoogleLoading;

  const onSubmit = async (data) => {
    try {
      setError("");
      await login(data.email, data.password);
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError(getAuthErrorMessage(err));
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError("");
      setIsGoogleLoading(true);
      await loginWithGoogle();
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError(getAuthErrorMessage(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-brand-bg lg:grid lg:grid-cols-[1fr_1fr]">

      {/* LEFT PANEL */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-brand-dark p-10 text-white lg:flex xl:p-14">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-primary/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-brand-accent/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white font-black text-brand-dark">
            L
          </div>
          <span className="text-lg font-bold">LearnDesk</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-brand-primary">
            Education Management Platform
          </p>

          <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
            Everything your institution needs.
          </h1>

          <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
            Manage students, admissions, classes, assessments and academic
            records from one connected platform.
          </p>

          <div className="mt-8 space-y-4">
            <Feature text="Student and admission management" />
            <Feature text="Classes, batches and attendance" />
            <Feature text="Assessments and academic records" />
            <Feature text="Institutional reporting" />
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/40">
          <ShieldCheck size={15} />
          Secure institutional access
        </div>
      </section>

      {/* LOGIN PANEL */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12">

        <div className="w-full max-w-md">

          {/* MOBILE BRAND */}
          <div className="mb-12 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-dark font-black text-white">
              L
            </div>
            <span className="text-lg font-bold text-brand-dark">
              LearnDesk
            </span>
          </div>

          {/* HEADING */}
          <div className="mb-7">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-primary">
              Portal Login
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-brand-dark">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-brand-muted">
              Sign in to access your institution's workspace.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* FORM */}
          <div className="rounded-xl border border-brand-border bg-brand-card p-5 shadow-sm sm:p-7">

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-brand-dark"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  disabled={isLoading}
                  autoComplete="email"
                  placeholder="name@example.com"
                  {...register("email", {
                    required: "Email is required",
                  })}
                  className={`h-11 w-full rounded-lg border bg-brand-bg px-3.5 text-sm text-brand-dark outline-none transition focus:bg-white focus:ring-2 disabled:opacity-60 ${
                    errors.email
                      ? "border-red-400 focus:ring-red-100"
                      : "border-brand-border focus:border-brand-primary focus:ring-brand-primary/10"
                  }`}
                />

                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-brand-dark"
                  >
                    Password
                  </label>

                  <Link
                    href="/login/forgot-password"
                    className="text-xs font-semibold text-brand-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <input
                  id="password"
                  type="password"
                  disabled={isLoading}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password", {
                    required: "Password is required",
                  })}
                  className={`h-11 w-full rounded-lg border bg-brand-bg px-3.5 text-sm text-brand-dark outline-none transition focus:bg-white focus:ring-2 disabled:opacity-60 ${
                    errors.password
                      ? "border-red-400 focus:ring-red-100"
                      : "border-brand-border focus:border-brand-primary focus:ring-brand-primary/10"
                  }`}
                />

                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* SIGN IN */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-brand-border" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                Or
              </span>
              <div className="h-px flex-1 bg-brand-border" />
            </div>

            {/* GOOGLE */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-brand-border bg-white text-sm font-semibold text-brand-dark transition hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGoogleLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <GoogleIcon />
              )}

              {isGoogleLoading ? "Connecting..." : "Continue with Google"}
            </button>
          </div>

          {/* REGISTER */}
          <p className="mt-6 text-center text-sm text-brand-muted">
            Don't have an account?{" "}
            <Link
              href="/login/registerPage"
              className="font-semibold text-brand-primary hover:underline"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-brand-muted">
            © {new Date().getFullYear()} LearnDesk. All rights reserved.
          </p>

        </div>
      </section>
    </main>
  );
};

const Feature = ({ text }) => (
  <div className="flex items-center gap-3 text-sm text-white/75">
    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10">
      <Check size={12} className="text-brand-primary" />
    </div>
    {text}
  </div>
);

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M21.35 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.23a4.47 4.47 0 0 1-1.94 2.93v2.44h3.14c1.84-1.69 2.92-4.18 2.92-7.2Z"
    />
    <path
      fill="#34A853"
      d="M12 21.7c2.63 0 4.84-.87 6.45-2.35l-3.14-2.44c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.28v2.52A9.74 9.74 0 0 0 12 21.7Z"
    />
    <path
      fill="#FBBC05"
      d="M6.53 13.8A5.86 5.86 0 0 1 6.22 12c0-.63.11-1.24.31-1.8V7.68H3.28A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.05 1.03 4.32l3.25-2.52Z"
    />
    <path
      fill="#EA4335"
      d="M12 6.17c1.43 0 2.72.49 3.73 1.45l2.8-2.8C16.84 3.27 14.63 2.3 12 2.3a9.74 9.74 0 0 0-8.72 5.38l3.25 2.52C7.3 7.89 9.46 6.17 12 6.17Z"
    />
  </svg>
);

function getAuthErrorMessage(error) {
  switch (error?.code) {
    case "auth/invalid-credential":
      return "Invalid email or password.";
    case "auth/user-not-found":
      return "No account was found with this email.";
    case "auth/wrong-password":
      return "Incorrect password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";
    default:
      return error?.message || "Something went wrong. Please try again.";
  }
}

export default LoginPage;
