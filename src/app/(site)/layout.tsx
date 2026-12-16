import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Analytics } from "@/components/Analytics";
import { PageWorld } from "@/components/world/PageWorld";
import { FirmFrame } from "@/components/FirmFrame";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <FirmFrame>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <PageWorld />
      <Header />
      <main id="main" className="relative z-[1]">{children}</main>
      <Footer />
      <WhatsAppButton />
      <Analytics />
    </FirmFrame>
  );
}
