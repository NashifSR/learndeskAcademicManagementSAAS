"use client";

import RegisterForm from "@/Auth/components/forms/RegistrationForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-bg px-4 py-10">
      <RegisterForm />
    </main>
  );
}