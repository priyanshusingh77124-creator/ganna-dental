import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Onest } from "next/font/google";
import { HireLink } from "@/components/HireLink";
import { Nav } from "@/components/Nav";
import { site } from "@/data/site";
import { PreviewFor } from "@/components/PreviewFor";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });
const bagel = Bagel_Fat_One({ subsets: ["latin"], weight: "400", variable: "--font-bagel", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: site.title, description: site.description, type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#e4f2c9" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${onest.variable} ${bagel.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans">
        <a href="#main" className="btn btn-go sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10">
          {site.skipLink}
        </a>
        <PreviewFor copy={site.preview} />
        <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-4 sm:px-8">
          <p className="font-fat text-2xl">{site.name}</p>
          <Nav />
        </header>
        <main id="main" className="grow">
          {children}
        </main>
        <div className="cane" />
        <footer className="bg-cane text-white [&_:focus-visible]:outline-white">
          <p className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
            {site.footer.text} <HireLink />
          </p>
        </footer>
      </body>
    </html>
  );
}
