import "./font.css";
import "./globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { container } from "./_components/container";
import { Header } from "./_components/header";
import { Footer } from "./_components/footer";

export const metadata: Metadata = {
  title: { default: "smnm", template: "%s | smnm" },
  description: "배움 뿐만 아니라 일상도 기록하는 블로그",
};

const styles = {
  html: "scroll-pt-20",
  body: "flex min-h-dvh flex-col bg-background text-foreground",
  skipLink:
    "fixed top-2 left-2 z-20 -translate-y-20 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0",
  main: "flex-1 py-10",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={styles.html} suppressHydrationWarning>
      <body className={styles.body}>
        <ThemeProvider attribute="class">
          <a href="#content" className={styles.skipLink}>
            본문 바로가기
          </a>
          <Header />
          <main id="content" className={`${container} ${styles.main}`}>
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
