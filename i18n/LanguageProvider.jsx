
"use client";

import { useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "./index";

export default function LanguageProvider({ children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("learndesk-language");

    if (savedLanguage === "bn" || savedLanguage === "en") {
      i18n.changeLanguage(savedLanguage);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    const handleLanguageChange = (language) => {
      localStorage.setItem("learndesk-language", language);
    };

    i18n.on("languageChanged", handleLanguageChange);

    return () => {
      i18n.off("languageChanged", handleLanguageChange);
    };
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      {ready ? children : null}
    </I18nextProvider>
  );
}
