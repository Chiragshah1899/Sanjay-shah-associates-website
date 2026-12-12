import { collection, config, fields } from "@keystatic/core";

/**
 * Content editing at /keystatic.
 * - Local (default): edits files on the machine running `npm run dev`.
 * - GitHub (production): set NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=owner/name plus the
 *   Keystatic GitHub app env vars; each save becomes a commit and the site
 *   redeploys. See docs/EDITING.md.
 */
const repo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO;

const optionalSelect = <T extends string>(label: string, options: { label: string; value: T }[], description?: string) =>
  fields.select({ label, description, options: [{ label: "— not set —", value: "" as T }, ...options], defaultValue: "" as T });

export default config({
  storage: repo ? { kind: "github", repo: repo as `${string}/${string}` } : { kind: "local" },
  ui: {
    brand: { name: "SSA / Test Fab India" },
    navigation: { Catalogue: ["products"], Knowledge: ["articles"] },
  },
  collections: {
    products: collection({
      label: "Products",
      path: "content/products/*",
      format: { data: "json" },
      slugField: "name",
      columns: ["code", "family"],
      parseSlugForSort: (s) => s,
      schema: {
        name: fields.slug({
          name: { label: "Product name", description: "Plain and exact. No brand names, e.g. 'Instant coffee', not a brand." },
          slug: {
            label: "Web address",
            description: "Use the code in lower case with '/' as '-': 104, 106-d, tfi-22. Changing it breaks shared links.",
          },
        }),
        code: fields.text({ label: "Code", description: "Exactly as printed, e.g. 104, 106/D, TFI-22. Leave empty if there is no code yet." }),
        order: fields.integer({ label: "Sort order", description: "Lower numbers appear first in the catalogue.", defaultValue: 9999 }),
        family: fields.select({
          label: "Range",
          options: [
            { label: "Test fabrics and yarns", value: "fabrics" },
            { label: "Standard test materials", value: "standards" },
            { label: "Stained fabrics", value: "stains" },
            { label: "Dishwasher plates", value: "plates" },
          ],
          defaultValue: "fabrics",
        }),
        description: fields.text({ label: "Short description", multiline: true, description: "Only facts you can stand behind." }),
        fibre: fields.text({ label: "Fibre / base material", description: "Fabrics and yarns only, e.g. Cotton, Polyester / cotton" }),
        form: fields.text({ label: "Construction / form", description: "Woven, Knitted, Yarn, Skein, Towel, Tape, Swatch / sheet, Plate…" }),
        state: optionalSelect("Supplied as", [
          { label: "Ready for dyeing (RFD)", value: "RFD" },
          { label: "Greige", value: "Greige" },
          { label: "Dyed", value: "Dyed" },
          { label: "Stained", value: "Stained" },
        ]),
        uses: fields.array(fields.text({ label: "Use" }), { label: "Intended uses", itemLabel: (p) => p.value }),
        stainType: optionalSelect("Stain type", [
          { label: "Starches", value: "starch" },
          { label: "Fats and oils", value: "fat" },
          { label: "Sebum", value: "sebum" },
          { label: "Proteins", value: "protein" },
          { label: "Bleachable", value: "bleachable" },
          { label: "Particulate soils", value: "particulate" },
          { label: "Cosmetics", value: "cosmetic" },
          { label: "Dyes and inks", value: "dye" },
          { label: "Mixed food", value: "food" },
        ]),
        baseFabric: fields.text({ label: "Base fabric (stains)", description: "Cotton, Polycotton or Knitted cotton" }),
        asian: fields.checkbox({ label: "Part of the Indian and Asian collection" }),
        inHouse: fields.checkbox({ label: "Developed in-house" }),
        standards: fields.array(fields.text({ label: "Standard" }), {
          label: "Related test standards",
          description: "Shown with a note that confirmation by the technical team is pending.",
          itemLabel: (p) => p.value,
        }),
        formats: fields.array(fields.text({ label: "Format" }), { label: "Available formats / pack sizes", itemLabel: (p) => p.value }),
        photo: fields.text({ label: "Photo path", description: "Upload to public/photos and enter /photos/file.jpg. Real photographs only." }),
        tint: fields.text({ label: "Illustration colour", description: "Hex colour for the swatch illustration when there is no photo, e.g. #D69A12" }),
        sourceName: fields.text({ label: "Name as printed in old brochure (internal, never shown)" }),
        confirm: fields.array(fields.text({ label: "Note" }), {
          label: "Owner check notes (internal, never shown)",
          description: "Open questions. Feeds docs/CONFIRM_WITH_OWNER.md.",
          itemLabel: (p) => p.value,
        }),
        hidden: fields.checkbox({ label: "Hide from the website", description: "Keeps the record but removes the page." }),
      },
    }),
    articles: collection({
      label: "Knowledge articles",
      path: "content/articles/*",
      format: { contentField: "body" },
      slugField: "title",
      entryLayout: "content",
      schema: {
        title: fields.slug({ name: { label: "Title" } }),
        summary: fields.text({ label: "Summary (one or two sentences, also used for search engines)", multiline: true }),
        status: fields.select({
          label: "Status",
          options: [
            { label: "Outline (not yet written)", value: "outline" },
            { label: "Published", value: "published" },
          ],
          defaultValue: "outline",
        }),
        related: fields.array(fields.text({ label: "Product web address" }), {
          label: "Related products",
          description: "e.g. 104, tfi-22, multifibre-fabric",
          itemLabel: (p) => p.value,
        }),
        body: fields.markdoc({ label: "Article" }),
      },
    }),
  },
});
