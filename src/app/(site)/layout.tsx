import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Analytics } from "@/components/Analytics";
import { PageBackdrop } from "@/components/backdrop/PageBackdrop";
import { FirmFrame } from "@/components/FirmFrame";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <FirmFrame>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <PageBackdrop />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppButton />
      <Analytics />
    </FirmFrame>
  );
}
