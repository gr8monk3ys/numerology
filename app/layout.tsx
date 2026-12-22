import type { Metadata, Viewport } from "next";
import { UnifrakturCook, Texturina } from "next/font/google";
import "./globals.css";
import { AdSenseScript } from "@/components/AdSense";
import { ADSENSE_PUBLISHER_ID } from "@/lib/adsense";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// The stand-ins while the two fonts load are sized in globals.css: next/font's own came out a tenth
// too narrow for this copy, so a line could wrap late and push the clock down.
// Blackletter for the wordmark, the two top heading levels and every numeral.
const fraktur = UnifrakturCook({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-fraktur",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Numen Display Fallback"],
});

// A text face cut from the same pen as the blackletter, for everything read.
const texturina = Texturina({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-texturina",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Numen Text Fallback", "Numen Text Fallback Android"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://numen.lscaturchio.xyz"),
  title: {
    default: "Numen · Esoteric Numerology Calculator",
    template: "%s · Numen",
  },
  description:
    "Reveal the hidden numbers of your name and birth date. A complete esoteric numerology suite — Life Path, Expression, Soul Urge, Karmic Debt, Pinnacles, angel numbers, tarot & astrological correspondences, and more.",
  keywords: [
    "numerology",
    "life path number",
    "expression number",
    "soul urge",
    "angel numbers",
    "chaldean numerology",
    "pythagorean numerology",
    "esoteric",
    "numerology calculator",
  ],
  // Each page sets its own title, description, canonical address and preview card (lib/seo.ts); these are what
  // a page that forgets (the 404) falls back to. The preview image is app/opengraph-image.jpg.
  openGraph: { siteName: "Numen", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  // Lets AdSense verify the site without waiting for its script to load.
  other: { "google-adsense-account": ADSENSE_PUBLISHER_ID },
};

// The browser chrome matches the page: the day ground every page opens on.
export const viewport: Viewport = {
  themeColor: "#1d2f9c",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraktur.variable} ${texturina.variable}`}
    >
      <body className="min-h-screen">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        <AdSenseScript />
      </body>
    </html>
  );
}
