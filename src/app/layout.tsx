import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { artists } from "@/data/artists";
import { IS_PUBLIC, SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const barlow = Barlow_Semi_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const count = artists.filter((a) => !a.isHall).length;
const description = `Karta över ${count} konstnärer som öppnar sina ateljéer i östra Skåne ${SITE.dates} ${SITE.year}. Sök, spara favoriter och planera din runda.`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1a18" },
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
  openGraph: { title: `${SITE.title} – ${SITE.orgShort}`, description, locale: "sv_SE", type: "website" },
  // Inget ska hamna i sökmotorer förrän kartan släpps.
  robots: IS_PUBLIC ? { index: true, follow: true } : { index: false, follow: false },
};

// Sätter mörkt läge innan sidan ritas, så att den inte blinkar ljust först.
const themeScript = `try{var s=localStorage.getItem("konstrundan-dark");if(s==="true"||(s===null&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sv" className={`${inter.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
