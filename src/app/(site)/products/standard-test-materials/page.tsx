import type { Metadata } from "next";
import Link from "next/link";
import { FamilyHeader, FamilyList } from "@/components/FamilyList";
import { standardMaterials } from "@/data";
import { Film } from "@/components/film/Film";
import { standardsReel } from "@/components/film/reels";

export const metadata: Metadata = {
  title: "Standard test materials: multifibre, adjacent fabrics, Blue Wool, grey scales",
  description:
    "We supply multifibre fabrics, adjacent fabrics, crocking cloth, Blue Wool light fastness standards, grey scales, phenolic yellowing control fabric and wool abradent fabric for colour fastness testing.",
  alternates: { canonical: "/products/standard-test-materials" },
};

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        <FamilyHeader
          kicker="Sanjay Shah & Associates"
          title="Standard test materials"
          story="multifibre"
          intro={
            <>
              <p>
                We supply the reference materials colour fastness tests call for: multifibre and adjacent fabrics, crocking cloth, Blue Wool standards,
                grey scales, phenolic yellowing control fabric and wool abradent fabric.
              </p>
              <p className="mt-3">
                Our coded single-fibre adjacent fabrics are in the <Link href="/products?application=Staining%20(adjacent)" className="text-accent underline">catalogue</Link>.
                Which standard each item relates to is listed on its page and in <Link href="/find-by-standard" className="text-accent underline">Find by Standard</Link>.
              </p>
            </>
          }
        />
      </div>
      <Film id="standards-film" label="Film" title="The reference set" intro="Every reference material we supply for colour fastness testing." {...standardsReel()} />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <FamilyList title="Supplied reference materials" items={standardMaterials} note="Standards shown on each page are pending confirmation by our technical team." />
      </div>
    </>
  );
}
