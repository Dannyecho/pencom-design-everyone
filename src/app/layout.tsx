import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Layout from "@/components/layout/Layout";
import { A11Y_BOOT } from "@/lib/a11y-config";
import { I18nProvider } from "@/i18n/I18nProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PenCom Nigeria | National Pension Commission", template: "%s | PenCom" },
  description: "Pensions made clear for every Nigerian: services, regulations, news and help from the National Pension Commission.",
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
  // Stop iOS Safari turning numbers into phone links: it changes the page before React loads (a hydration mismatch).
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#105D1D" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The language switcher and first-visit popup set attributes on <html> after load.
    // data-scroll-behavior: Next turns the smooth scrolling off while it changes pages, so a new page opens at the very top.
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* Before paint: hide the updates strip if the reader closed it this visit, so the page does not jump. */}
        <script dangerouslySetInnerHTML={{ __html: `try{sessionStorage.getItem("pencom:updates-hidden")==="1"&&document.documentElement.classList.add("strip-off")}catch(e){}` }} />
        {/* Before paint: the reader's accessibility settings (text size, contrast, spacing...), see src/lib/a11y.ts. */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT }} />
      </head>
      <body>
        <I18nProvider>
          <Layout>{children}</Layout>
        </I18nProvider>
      </body>
    </html>
  );
}
