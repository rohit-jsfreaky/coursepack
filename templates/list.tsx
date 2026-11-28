/**
 * The reading list: an A4 PDF for the course page or the first class. Week by week, each reading's citation in the
 * chosen style, how students can read it free (or that they can't), and a link to the free copy. Ends with the
 * readings that have no free copy, for the library. Blocks go onto pages by estimated height, because a Document page
 * doesn't flow by itself.
 */
import { Fragment, type ReactNode } from "react";
import { Column, Document, Link, PageBreak, PageFooter, PageNumber, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { ACCESS, Chip, FONT_FILES, INDIGO, INK, INK2, LINE, MUTED, SANS, SERIF, WASH, example, fields, longDate, type Item, type Values } from "./_shared/doc.tsx";

const W = 682;
const label = { fontFamily: SANS, fontWeight: 700, fontSize: 7.5, letterSpacing: 0.9, textTransform: "uppercase", color: MUTED } as const;
const lines = (s: string, per: number) => Math.max(1, Math.ceil(s.length / per));

function Entry({ it }: { it: Item }) {
  return (
    <Row style={{ width: W, gap: 10, padding: [6, 0], alignItems: "start" }}>
      <Text style={{ width: 20, fontFamily: SERIF, fontWeight: 600, fontSize: 11, color: INDIGO }}>{String(it.n)}</Text>
      <Column style={{ width: W - 30, gap: 4 }}>
        <Text style={{ fontFamily: SERIF, fontSize: 11, lineHeight: 1.35 }}>{it.note ? `${it.cite} (${it.note})` : it.cite}</Text>
        <Row style={{ width: W - 30, gap: 8, alignItems: "center" }}>
          <Chip access={it.access} size={7} />
          <Text style={{ width: W - 30 - 110, fontSize: 8, color: INK2 }}>
            {it.line}
            {it.url ? " " : ""}
            {it.url ? (
              <Link href={it.url} style={{ color: INDIGO }}>
                Open the free copy
              </Link>
            ) : null}
          </Text>
        </Row>
      </Column>
    </Row>
  );
}
const height = (it: Item) => 16 + 15 * lines(it.cite + (it.note ?? ""), 100) + 12 * lines(it.line + (it.url ? " Open the free copy" : ""), 120);

export default template({
  id: "coursepack.List",
  version: "1.0.0",
  label: "Reading list (PDF)",
  guidance: "For the course page or the first class: each reading, and whether students can read it free.",
  root: "Document",
  formats: { a4: { size: "A4", orientation: "portrait" } },
  fields,
  example,
  render(input) {
    const v = input as unknown as Values;
    const c = v.counts;
    const blocks: Array<[ReactNode, number]> = [];
    for (const w of v.weeks) {
      blocks.push([<Text key={`w${w.title}`} style={{ width: W, fontFamily: SERIF, fontWeight: 600, fontSize: 15, padding: [8, 0, 2], border: { bottom: `0.75px solid ${LINE}` } }}>{w.title}</Text>, 34]);
      for (const it of w.items) blocks.push([<Entry key={`i${it.n}`} it={it} />, height(it)]);
    }
    const closed = v.weeks.flatMap((w) => w.items).filter((i) => i.access === "closed");
    if (closed.length) {
      blocks.push([
        <Column key="lib" style={{ width: W, gap: 3, padding: [10, 12], backgroundColor: WASH }}>
          <Text style={{ ...label, color: ACCESS.closed.ink }}>For the library: no free copy found</Text>
          {closed.map((i) => (
            <Text key={i.n} style={{ fontSize: 8.5, color: INK2 }}>{`${i.n}. ${i.short}, “${i.title}” · ${i.doi.replace("https://", "")}`}</Text>
          ))}
        </Column>,
        34 + 13 * closed.length,
      ]);
    }
    const pages: ReactNode[][] = [[]];
    let room = v.note ? 690 : 730;
    for (const [node, h] of blocks) {
      if (h > room && pages.at(-1)!.length) {
        pages.push([]);
        room = 900;
      }
      pages.at(-1)!.push(node);
      room -= h;
    }
    const free = c.free + c.accepted;
    return (
      <Document size="A4" margin={56} title={`Reading list: ${v.course}`} lang="en" fonts={FONT_FILES} style={{ fontFamily: SANS, fontSize: 10, color: INK, gap: 6 }}>
        <Row style={{ width: W, alignItems: "end", padding: [0, 0, 6], border: { bottom: `2px solid ${INDIGO}` } }}>
          <Column>
            <Text style={{ ...label, color: INDIGO }}>{`Reading list${v.term ? ` · ${v.term}` : ""}`}</Text>
          </Column>
          <Column style={{ width: 320 }}>
            <Text style={{ ...label, textAlign: "right" }}>{`${v.by ? `${v.by} · ` : ""}checked ${longDate(v.date)}`}</Text>
          </Column>
        </Row>
        <Column style={{ width: W, gap: 4, padding: [8, 0, 4] }}>
          <Text style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 24, lineHeight: 1.15 }}>{v.course}</Text>
          <Text style={{ fontSize: 10, color: INK2 }}>{`${c.readings} readings, cited in ${v.style}. ${free} free to read in their final form, ${c.preprint} only as a preprint, ${c.closed} with no free copy found.`}</Text>
          {v.note ? <Text style={{ fontSize: 9.5, padding: [6, 10], backgroundColor: WASH }}>{v.note}</Text> : null}
        </Column>
        {pages.map((page, i) => (
          <Fragment key={i}>
            {i ? <PageBreak /> : null}
            {page}
          </Fragment>
        ))}
        <PageFooter style={{ padding: [8, 0, 0], border: { top: `0.75px solid ${LINE}` } }}>
          <Row>
            <Column>
              <Text style={{ fontSize: 7.5, color: MUTED }}>{`Coursepack · free copies found by OpenAlex, citations formatted by the DOI registrars, ${longDate(v.date)} · your library may have more`}</Text>
            </Column>
            <Column style={{ width: 70 }}>
              <Text style={{ fontSize: 7.5, color: MUTED, textAlign: "right" }}>
                Page <PageNumber /> of <PageNumber total />
              </Text>
            </Column>
          </Row>
        </PageFooter>
      </Document>
    );
  },
});
