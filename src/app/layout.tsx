import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { SITE } from "@/lib/site";
import { DEFAULT_LOCALE, dirOf } from "@/i18n/config";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Sanjay Shah & Associates and Test Fab India: test fabrics, stained fabrics and stain tiles",
    template: "%s | Sanjay Shah & Associates",
  },
  description:
    "Test fabrics, stained fabrics and dishwasher test plates for dye, pigment, auxiliary and detergent laboratories. Made in Vapi, India, since 1982.",
  openGraph: { siteName: SITE.name, type: "website", locale: "en" },
};

export const viewport: Viewport = { themeColor: "#e3e4e2" };

// Runs before paint so the chosen light source never flashes.
const lightBoot = `try{var l=JSON.parse(localStorage.getItem('ssa-light'));if(l==='a'||l==='uv'||l==='d65')document.documentElement.dataset.light=l}catch(e){}`;
// Same test as useCapable: page 3D slots take space only when 3D will run.
const storyBoot = `try{var c=document.createElement('canvas'),n=navigator.connection;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(n&&n.saveData)&&localStorage.getItem('ssa-story')!=='stills'&&(c.getContext('webgl2')||c.getContext('webgl')))document.documentElement.dataset.threeD='on'}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      dir={dirOf(DEFAULT_LOCALE)}
      data-light="d65"
      data-three-d="off"
      suppressHydrationWarning
      className={`${archivo.variable} ${plex.variable} ${plexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lightBoot + storyBoot }} />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
