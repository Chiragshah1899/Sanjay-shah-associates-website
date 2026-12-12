import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SITE } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Test fabrics, stain swatches and dishwasher plates | Sanjay Shah & Associates",
    template: "%s | Sanjay Shah & Associates",
  },
  description:
    "Test fabrics, stained fabrics and dishwasher test plates for dye, pigment, auxiliary and detergent laboratories. Made in Vapi, India, since 1982.",
  openGraph: { siteName: SITE.name, type: "website", locale: "en" },
};

export const viewport: Viewport = { themeColor: "#e3e4e2" };

// Runs before paint so the chosen light source never flashes.
const lightBoot = `try{var l=JSON.parse(localStorage.getItem('ssa-light'));if(l==='a'||l==='uv'||l==='d65')document.documentElement.dataset.light=l}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-light="d65"
      suppressHydrationWarning
      className={`${archivo.variable} ${plex.variable} ${plexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lightBoot }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
