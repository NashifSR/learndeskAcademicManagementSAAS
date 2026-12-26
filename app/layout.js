
import { AuthProvider } from "@/Auth/context/AuthContext";
import LanguageProvider from "@/i18n/LanguageProvider";

import "./globals.css";
import LayoutWrapper from "./sharedComponents/LayoutWrapper";

export const metadata = {
  title: "LearnDesk",
  description: "Education Management Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <LanguageProvider>
          <AuthProvider>
            <LayoutWrapper>{children}</LayoutWrapper>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
