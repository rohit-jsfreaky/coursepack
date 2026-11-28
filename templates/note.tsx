/**
 * The note: the reading list as an email to students, week by week, each reading linked to its free copy (or its DOI,
 * with what to do when there is no free copy).
 */
import { Column, Email, Heading, Link, Section, Text } from "@hyper-elements/react";
import { lint } from "@hyper-elements/lint";
import { template } from "@hyper-elements/react/template";
import { ACCESS, FONT_URLS, INDIGO, INK, INK2, LINE, MUTED, SERIF, WASH, example, fields, longDate, theme, type Values } from "./_shared/doc.tsx";

const label = { fontWeight: 700, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED } as const;

export default template({
  id: "coursepack.Note",
  version: "1.0.0",
  label: "Readings for students (email)",
  guidance: "Send it at the start of term: every reading, linked to a copy students can open.",
  root: "Email",
  fields,
  rules: { plugins: { lint: lint() }, require: { lint: ["lang", "contrast", "link-text"] }, root: { previewText: true } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const c = v.counts;
    return (
      <Email theme={theme} lang="en" width={600} fonts={FONT_URLS} title={`Readings: ${v.course}`} previewText={`${c.readings} readings over ${v.weeks.length} weeks; ${c.free + c.accepted + c.preprint} have a free copy.`} style={{ gap: 0 }}>
        <Section style={{ padding: [28, 24, 12] }}>
          <Text style={{ ...label, color: INDIGO }}>{`Reading list${v.term ? ` · ${v.term}` : ""}`}</Text>
        </Section>
        <Column style={{ apply: ["card"] }}>
          <Heading level={1}>{v.course}</Heading>
          <Text style={{ color: INK2 }}>{`${c.readings} readings over ${v.weeks.length} weeks. Each link opens a free copy where one exists; a preprint is the version before peer review, so cite the published one.`}</Text>
          {v.note ? <Text style={{ padding: [10, 14], backgroundColor: WASH, color: INK }}>{v.note}</Text> : null}
          {v.weeks.map((w) => (
            <Column key={w.title} style={{ gap: 0 }}>
              <Text style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 19, color: INK, padding: [10, 0, 4] }}>{w.title}</Text>
              {w.items.map((it) => (
                <Column key={it.n} style={{ gap: 2, padding: [8, 0], border: { top: `1px solid ${LINE}` } }}>
                  <Text style={{ fontSize: 15, color: INK }}>
                    <Link href={it.url ?? it.doi} style={{ color: INDIGO }}>
                      {it.title}
                    </Link>
                  </Text>
                  <Text style={{ fontSize: 14, color: INK2 }}>{`${it.short}${it.note ? ` · ${it.note}` : ""}`}</Text>
                  <Text style={{ fontSize: 14, fontWeight: 600, color: ACCESS[it.access].ink }}>{it.line}</Text>
                </Column>
              ))}
            </Column>
          ))}
        </Column>
        <Section style={{ padding: [16, 24, 28] }}>
          <Text style={{ fontSize: 14, color: MUTED }}>{`${v.by ? `From ${v.by}. ` : ""}Free copies found by OpenAlex on ${longDate(v.date)}. Your library may give you access to the others.`}</Text>
        </Section>
      </Email>
    );
  },
});
