/**
 * A course reading list from DOIs: each reading's citation (the CSL style the DOI's registrar formats: APA, Chicago
 * author-date or IEEE) and whether students can read it free, from OpenAlex's open access data (its best free copy:
 * publisher-hosted beats repository, published beats accepted beats submitted).
 * Pure, no imports: the app, the sample script, the templates and the tests share it.
 * APIs: api.openalex.org/works?filter=doi:a|b (CORS open); doi.org content negotiation, Accept: text/x-bibliography.
 */

export type Wanted = { doi: string; note?: string; week: number };
export type Week = { title: string };
export type Access = "free" | "accepted" | "preprint" | "closed";
export type Reading = { doi: string; title: string; year?: number; authors: string; venue?: string; access: Access; url?: string; host?: string; license?: string };

const DOI = /10\.\d{4,9}\/[^\s|"<>]+/i;

/** Weeks (a line starting "#", or "Week …", "Session …", "Unit …" without a DOI) and DOIs in any form, with "| note". */
export function parseList(text: string) {
  const weeks: Week[] = [];
  const items: Wanted[] = [];
  const seen = new Set<string>();
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const [what, ...rest] = line.split("|");
    const m = what.match(DOI);
    if (!m) {
      if (/^#|^(week|session|unit|topic|part|module|class|day)\b/i.test(line)) weeks.push({ title: line.replace(/^#+\s*/, "").slice(0, 80) });
      continue;
    }
    const doi = m[0].replace(/[.,;)\]]+$/, "").toLowerCase();
    if (seen.has(doi)) continue;
    seen.add(doi);
    if (!weeks.length) weeks.push({ title: "Readings" });
    items.push({ doi, note: rest.join("|").trim().slice(0, 80) || undefined, week: weeks.length - 1 });
  }
  return { weeks, items };
}

export const openAlexUrl = (dois: string[]) =>
  `https://api.openalex.org/works?per_page=50&select=id,doi,display_name,publication_year,type,open_access,best_oa_location,primary_location,authorships&filter=doi:${dois.map(encodeURIComponent).join("|")}`;
export const STYLES = { apa: "APA 7", "chicago-author-date": "Chicago author-date", ieee: "IEEE" } as const;
export type Style = keyof typeof STYLES;
/** doi.org hands the request to the DOI's registrar (Crossref, DataCite), which formats it with the CSL style. */
export const citeRequest = (doi: string, style: Style) => ({ url: `https://doi.org/${doi}`, headers: { Accept: `text/x-bibliography; style=${style}` } });

/** A formatted citation as plain text: DataCite answers with HTML (<i>, &amp;); IEEE numbers it "[1]". */
export function cleanCitation(s: string) {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/^\s*\[\d+\]\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

type Work = {
  doi?: string;
  display_name?: string;
  publication_year?: number;
  open_access?: { is_oa?: boolean; oa_status?: string; oa_url?: string | null };
  best_oa_location?: { landing_page_url?: string | null; pdf_url?: string | null; version?: string | null; license?: string | null; source?: { display_name?: string } | null } | null;
  primary_location?: { source?: { display_name?: string } | null } | null;
  authorships?: Array<{ author?: { display_name?: string } }>;
};

const surname = (n = "") => n.trim().split(/\s+/).pop() ?? n;
/** "LeCun, Bengio & Hinton", "Silver et al.". */
function authors(w: Work) {
  const names = (w.authorships ?? []).map((a) => surname(a.author?.display_name)).filter(Boolean);
  if (names.length > 3) return `${names[0]} et al.`;
  if (names.length > 1) return `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;
  return names[0] ?? "";
}

/** An OpenAlex work → a reading: how it can be read, and where. */
export function fromWork(w: Work): Reading | undefined {
  if (!w.doi) return undefined;
  const best = w.best_oa_location ?? undefined;
  const oa = !!w.open_access?.is_oa;
  const access: Access = !oa ? "closed" : best?.version === "submittedVersion" ? "preprint" : best?.version === "acceptedVersion" ? "accepted" : "free";
  const found = oa ? (best?.pdf_url ?? best?.landing_page_url ?? w.open_access?.oa_url ?? undefined) : undefined;
  // shortcut: repository links over http: are sent over https:, which handle.net and the big repositories serve; a
  // host without https would fail to open, upgrade then to checking each link.
  const url = found?.replace(/^http:\/\//i, "https://");
  let host = best?.source?.display_name ?? undefined;
  if (!host && url) {
    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      host = undefined;
    }
  }
  return {
    doi: w.doi.replace(/^https?:\/\/doi\.org\//i, "").toLowerCase(),
    title: (w.display_name ?? "").slice(0, 200),
    year: w.publication_year,
    authors: authors(w).slice(0, 80),
    venue: w.primary_location?.source?.display_name?.slice(0, 80),
    access,
    url: url ?? undefined,
    host: host?.slice(0, 60),
    license: best?.license ?? undefined,
  };
}

/** What a student will find, in a line. */
export function accessLine(r: Pick<Reading, "access" | "host">) {
  const at = r.host ? ` at ${r.host}` : "";
  if (r.access === "free") return `Free to read${at}.`;
  if (r.access === "accepted") return `Free as the author's accepted manuscript${at}: peer-reviewed, before the publisher's editing and layout, so page numbers differ.`;
  if (r.access === "preprint") return `Free only as a preprint${at}: the version before peer review, so wording may differ. Cite the published one.`;
  return "No free copy found: students will need the library's access or a copy on the course page.";
}

export type Meta = { course: string; term?: string; by?: string; date: string; note?: string; style: Style; card?: number };

/** The values the three templates take. */
export function toValues(list: ReturnType<typeof parseList>, readings: Map<string, Reading>, cites: Map<string, string>, meta: Meta) {
  const all = list.items.map((i) => ({ i, r: readings.get(i.doi) }));
  const found = all.filter((x): x is { i: Wanted; r: Reading } => !!x.r);
  const count = (a: Access) => found.filter((x) => x.r.access === a).length;
  let n = 0;
  const weeks = list.weeks
    .map((w, k) => ({
      title: w.title,
      items: found
        .filter((x) => x.i.week === k)
        .map(({ i, r }) => ({
          n: ++n,
          cite: (cites.get(r.doi) ? cleanCitation(cites.get(r.doi)!) : `${r.authors} (${r.year ?? "n.d."}). ${r.title}. https://doi.org/${r.doi}`).slice(0, 600),
          title: r.title,
          short: `${r.authors}${r.year ? ` (${r.year})` : ""}`.slice(0, 90),
          access: r.access,
          line: accessLine(r),
          url: r.url,
          doi: `https://doi.org/${r.doi}`,
          note: i.note,
        })),
    }))
    .filter((w) => w.items.length)
    .slice(0, 16);
  return {
    course: meta.course.trim().slice(0, 80) || "Course readings",
    term: meta.term?.trim().slice(0, 40) || undefined,
    by: meta.by?.trim().slice(0, 60) || undefined,
    date: meta.date,
    note: meta.note?.trim().slice(0, 300) || undefined,
    style: STYLES[meta.style],
    counts: { readings: found.length, free: count("free"), accepted: count("accepted"), preprint: count("preprint"), closed: count("closed"), missing: all.length - found.length },
    weeks,
    card: Math.min(Math.max(0, meta.card ?? 0), Math.max(0, weeks.length - 1)),
  };
}
