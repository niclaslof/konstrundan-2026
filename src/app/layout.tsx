import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { artists } from "@/data/artists";
import { IS_PUBLIC, SITE } from "@/lib/site";
import "./globals.css";

// Familjen Grotesk: en svensk grotesk med egen karaktär, läsbar även i små storlekar.
const grotesk = Familjen_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], display: "swap" });

const count = artists.filter((a) => !a.isHall).length;
const description = `Karta över ${count} konstnärer som öppnar sina ateljéer i östra Skåne ${SITE.dates} ${SITE.year}. Sök, spara favoriter och planera din runda.`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#181818" },
  ],
  width: "device-width",
  initialScale: 1,
};

// SITE_URL sätts när kartan får sin riktiga adress (karta.oskg.se). Annars används Vercels adress.
const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${SITE.title} – ${SITE.orgShort}`, template: `%s – ${SITE.title}` },
  description,
  manifest: "/manifest.json",
  icons: { icon: "/favicon-64.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Konstrundan" },
  openGraph: {
    title: `${SITE.title} – ${SITE.orgShort}`,
    description,
    locale: "sv_SE",
    type: "website",
    // Bilden görs av scripts/make_og.py. Konstnärssidorna har i stället konstnärens egen bild.
    images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: `${SITE.title}, ${SITE.dates}` }],
  },
  twitter: { card: "summary_large_image" },
  // Inget ska hamna i sökmotorer förrän kartan släpps.
  robots: IS_PUBLIC ? { index: true, follow: true } : { index: false, follow: false },
};

// Sätter mörkt läge och språk innan sidan ritas, så att den inte blinkar ljust först.
const themeScript = `try{var s=localStorage.getItem("konstrundan-dark");if(s==="true"||(s===null&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark");if(localStorage.getItem("konstrundan-sprak")==="en")document.documentElement.lang="en"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sv" className={grotesk.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Kartan hämtas från Google: öppna förbindelserna i förväg. */}
        <link rel="preconnect" href="https://maps.googleapis.com" />
        <link rel="preconnect" href="https://maps.gstatic.com" crossOrigin="" />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
