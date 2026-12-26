"use client";

import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function LanguageToggle() {
  const { i18n } = useTranslation();

  const currentLanguage = i18n.resolvedLanguage || "en";

  const toggleLanguage = () => {
    const nextLanguage = currentLanguage === "en" ? "bn" : "en";
    i18n.changeLanguage(nextLanguage);
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="z-[9999] flex h-10 items-center gap-2 rounded-lg bg-red-500 px-4 text-white"
    >
      <Languages size={18} />
      {currentLanguage === "en" ? "বাংলা" : "English"}
    </button>
  );
}