/**
 * The card: a 1200 × 630 image of one week's readings for the course page or the class announcement, each with how
 * students can read it.
 */
import { Canvas, Column, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { ACCESS, FONT_FILES, INDIGO, INK, INK2, LINE, MUTED, PAPER, SANS, SERIF, example, fields, type Values } from "./_shared/doc.tsx";

const W = 1200;
const H = 630;
const PAD = 64;
const IN = W - 2 * PAD;

export default template({
  id: "coursepack.Card",
  version: "1.0.0",
  label: "This week's readings (image)",
  guidance: "Post it on the course page or with the class announcement.",
  root: "Canvas",
  formats: { card: { width: W, height: H, scale: 1 } },
  fields,
  rules: { require: { core: ["image/overflow", "image/glyph", "image/fit"] } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const w = v.weeks[v.card] ?? v.weeks[0];
    const items = (w?.items ?? []).slice(0, 4);
    return (
      <Canvas width={W} height={H} fonts={FONT_FILES} style={{ backgroundColor: PAPER, fontFamily: SANS, color: INK, padding: [54, PAD, 0], gap: 0 }}>
        <Text fit={{ sizes: [19, 17], maxLines: 1 }} style={{ width: IN, fontWeight: 700, letterSpacing: 1.5, color: INDIGO }}>
          {`${v.course.toUpperCase()}${v.term ? ` · ${v.term.toUpperCase()}` : ""}`}
        </Text>
        <Text fit={{ sizes: [46, 40, 34], maxLines: 2 }} style={{ width: IN, fontFamily: SERIF, fontWeight: 600, lineHeight: 1.12, padding: [10, 0, 22] }}>
          {w?.title ?? "Readings"}
        </Text>
        {items.map((it) => {
          const a = ACCESS[it.access];
          return (
            <Row key={it.n} style={{ width: IN, gap: 20, padding: [14, 0], border: { top: `1.5px solid ${LINE}` }, alignItems: "start" }}>
              <Column style={{ width: IN - 250, gap: 2 }}>
                <Text fit={{ sizes: [25, 22, 19], maxLines: 2 }} style={{ width: IN - 250, fontFamily: SERIF, lineHeight: 1.2 }}>
                  {it.title}
                </Text>
                <Text fit={{ sizes: [18, 16], maxLines: 1 }} style={{ width: IN - 250, color: INK2 }}>
                  {it.short}
                </Text>
              </Column>
              <Column style={{ width: 230, padding: [6, 14], backgroundColor: a.bg }}>
                <Text fit={{ sizes: [19, 17, 15], maxLines: 1 }} style={{ width: 202, fontWeight: 700, color: a.ink }}>
                  {a.word}
                </Text>
              </Column>
            </Row>
          );
        })}
        {(w?.items.length ?? 0) > items.length ? <Text style={{ width: IN, fontSize: 17, color: MUTED }}>{`+ ${w!.items.length - items.length} more on the reading list`}</Text> : null}
        <Text style={{ width: IN, fontSize: 17, color: MUTED, padding: [16, 0, 0], border: { top: `1.5px solid ${LINE}` } }}>{`The whole course: ${v.counts.readings} readings · ${v.counts.free + v.counts.accepted} free · ${v.counts.preprint} preprint only · ${v.counts.closed} no free copy found`}</Text>
      </Canvas>
    );
  },
});
