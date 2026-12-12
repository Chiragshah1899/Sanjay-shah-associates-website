import { FAMILY_LABEL, STAIN_TYPE, products } from "@/data";


const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;

export function GET() {
  const head = ["Code", "Name", "Range", "Fibre / base", "Form", "Supplied as", "Stain type", "Uses", "Web page"];
  const rows = products.map((p) =>
    [
      p.code ?? "",
      p.name,
      FAMILY_LABEL[p.family],
      p.fibre ?? p.baseFabric ?? "",
      p.form ?? "",
      p.state ?? "",
      p.stainType ? STAIN_TYPE[p.stainType].label : "",
      p.uses.join("; "),
      `https://www.sanjayshahassociates.com/products/${p.slug}`,
    ]
      .map(cell)
      .join(","),
  );
  return new Response("﻿" + [head.join(","), ...rows].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="SSA-TFI-product-list.csv"' },
  });
}
