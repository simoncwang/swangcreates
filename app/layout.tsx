import "./globals.css";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "swangcreates",
  description: "stuff I make",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('theme');
                if (theme === 'light' || theme === 'dark') {
                  document.documentElement.dataset.theme = theme;
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="bg-background text-foreground font-sans">

        <header className="border-b border-border bg-surface px-6 py-3">
          <nav className="mx-auto flex max-w-[76rem] items-center justify-between gap-4" aria-label="Main">
            <Link href="/" className="text-lg font-bold tracking-tight hover:underline sm:text-xl">
              swangcreates.
            </Link>
            <div className="flex items-center gap-3 sm:gap-5">
              <a
                href="https://www.youtube.com/@swangcreates"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground hover:underline"
              >
                YouTube <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
              <ThemeToggle />
            </div>
          </nav>
        </header>

        <main className="max-w-5xl mx-auto p-6">{children}</main>
        <footer className="text-center p-6 text-sm text-muted">
          © {new Date().getFullYear()} swangcreates
        </footer>
      </body>
    </html>
  );
}
