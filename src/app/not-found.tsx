import SiteLayout from "./(site)/layout";
import { NotFoundContent } from "@/components/NotFoundContent";

/* Unmatched addresses anywhere on the site get the same 404, with header and footer. */
export default function NotFound() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  );
}
