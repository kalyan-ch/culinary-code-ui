import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { themeScript } from "@/lib/theme";
import { SessionProvider } from "@/lib/session";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Culinary Code",
  description: "Your personal cook book",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The theme script sets data-theme before React hydrates, so the attribute may differ.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${newsreader.variable} ${inter.variable} flex min-h-screen flex-col`}
      >
        <SessionProvider>
          <a href="#main-content" className="sr-only-focusable">
            Skip to main content
          </a>
          <Header />
          <main id="main-content" className="flex-1 w-full">
            {children}
          </main>
        </SessionProvider>
      </body>
    </html>
  );
}
