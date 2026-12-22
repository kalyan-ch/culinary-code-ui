import type { Metadata } from "next";
import { Abhaya_Libre, Lora } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { themeScript } from "@/lib/theme";
import { SessionProvider } from "@/lib/session";

// Headings use the Regular weight only; globals.css sets them to 400 to match.
const abhaya = Abhaya_Libre({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const lora = Lora({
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
        className={`${abhaya.variable} ${lora.variable} flex min-h-screen flex-col`}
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
