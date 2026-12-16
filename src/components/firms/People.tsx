import { Confirm } from "@/components/Confirm";
import { PEOPLE, SITE } from "@/lib/site";

/**
 * The three people, as cards. Photographs are not in yet, so each card shows
 * the person's initials on a cloth-coloured square in its place.
 */
export function People({ contact = false, headingLevel = 3 }: { contact?: boolean; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
      {PEOPLE.map((p) => (
        <li key={p.name} className="flex flex-col bg-panel">
          <div className="relative flex aspect-[16/9] items-end bg-fabric p-5" aria-hidden>
            <span className="font-display text-5xl font-medium leading-none text-muted">{p.initials}</span>
            <span className="absolute right-4 top-4 text-[11px] text-muted">Photo to follow</span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <H className="font-display text-2xl font-semibold">{p.name}</H>
            <p className="mt-1 text-muted">{p.role}</p>
            {contact && (
              <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="sr-only">Email</dt>
                  <dd className="[overflow-wrap:anywhere]">
                    {p.email ? (
                      <a className="underline" href={`mailto:${p.email}`}>
                        {p.email}
                      </a>
                    ) : (
                      <span className="flex flex-wrap items-center gap-2 text-muted">
                        Email: <Confirm ask={`email address for ${p.name}`} />
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd className="tnum">
                    Office <a className="underline" href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
