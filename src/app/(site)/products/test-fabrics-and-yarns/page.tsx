import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FamilyHeader, FamilyList } from "@/components/FamilyList";
import { fabrics } from "@/data";
import { Film } from "@/components/film/Film";
import { fabricReel } from "@/components/film/reels";

export const metadata: Metadata = {
  title: "Test fabrics and yarns, ready for dyeing",
  description:
    "Cotton, viscose, wool, silk, nylon 6, polyamide 6.6, polyester and blends, cationic, acetate, acrylic and polypropylene test fabrics and yarns. Ready for dyeing, greige or dyed, in pre-weighed pieces of 2, 2.5, 5 and 10 g.",
  alternates: { canonical: "/products/test-fabrics-and-yarns" },
};

const by = (f: (p: (typeof fabrics)[number]) => boolean) => fabrics.filter(f);
const GROUPS = [
  { title: "Cotton, ready for dyeing", items: by((p) => p.fibre?.startsWith("Cotton") === true && p.state === "RFD") },
  { title: "Cotton, greige and dyed (unfinished)", note: "For testing auxiliaries, detergents and enzymes.", items: by((p) => p.fibre?.startsWith("Cotton") === true && p.state !== "RFD") },
  { title: "Viscose", items: by((p) => p.fibre === "Viscose") },
  { title: "Wool", items: by((p) => p.fibre?.startsWith("Wool") === true) },
  { title: "Silk", items: by((p) => p.fibre === "Silk") },
  { title: "Nylon 6 and polyamide 6.6", items: by((p) => /Nylon|Polyamide/.test(p.fibre ?? "")) },
  { title: "Polyester and blends", items: by((p) => p.fibre?.startsWith("Polyester") === true) },
  { title: "Cationic, acetate, acrylic and polypropylene", items: by((p) => /Cationic|Acetate|Acrylic|Polypropylene/.test(p.fibre ?? "")) },
];

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        <FamilyHeader
          kicker="Sanjay Shah & Associates"
          title="Test fabrics and yarns"
          story="yarn"
          intro={
            <>
              <p>
                Fabrics and yarns for dye, pigment and auxiliary laboratories. Ready for dyeing (RFD), or greige and dyed unfinished cloth for testing
                auxiliaries, detergents and enzymes.
              </p>
              <p className="mt-3">
                Any yarn or fabric can be supplied as ready-made skeins or pieces of 2, 2.5, 5 or 10 g. Need something not listed?{" "}
                <Link href="/enquiry?ask=material%20not%20in%20the%20list" className="text-accent underline">Ask us</Link>.
              </p>
            </>
          }
        >
          <div className="relative aspect-[4/3] overflow-hidden border border-line">
            <Image src="/photos/cotton-fabric.jpg" alt="Folds of white cotton test fabric" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" priority />
          </div>
        </FamilyHeader>
      </div>
      <Film id="fabric-film" label="Film" title="From yarn to towel" intro="One material of every form we supply, from a single yarn to terry towelling." {...fabricReel()} />
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {GROUPS.map((g) => (
          <FamilyList key={g.title} {...g} />
        ))}
      </div>
    </>
  );
}
