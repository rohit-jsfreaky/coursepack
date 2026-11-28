import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { accessLine, cleanCitation, fromWork, parseList, toValues, type Reading } from "../templates/_shared/pack.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../public/samples/${f}`, import.meta.url), "utf8"));
const works = read("openalex.json").results as Parameters<typeof fromWork>[0][];
const byDoi = (d: string) => fromWork(works.find((w) => w.doi?.toLowerCase().endsWith(d))!)!;

test("reads weeks and DOIs in any form, with notes, without repeats", () => {
  const { weeks, items } = parseList("10.1234/loose\n10.1/too-short\n# Week 1 · Start\nhttps://doi.org/10.1038/NATURE14539.\ndoi:10.1126/science.aaa8415 | skim\nWeek 2: More\n10.1038/nature14539\nnot a doi");
  assert.deepEqual(weeks.map((w) => w.title), ["Readings", "Week 1 · Start", "Week 2: More"]);
  assert.deepEqual(items, [
    { doi: "10.1234/loose", note: undefined, week: 0 },
    { doi: "10.1038/nature14539", note: undefined, week: 1 },
    { doi: "10.1126/science.aaa8415", note: "skim", week: 1 },
  ]);
});

test("access from OpenAlex's best free copy: published, accepted, preprint, none", () => {
  assert.equal(byDoi("10.1023/a:1010933404324").access, "free");
  assert.equal(byDoi("10.1038/s42256-019-0048-x").access, "accepted");
  const lecun = byDoi("10.1038/nature14539");
  assert.equal(lecun.access, "preprint");
  assert.equal(lecun.host, "HAL");
  assert.equal(lecun.authors, "LeCun, Bengio & Hinton");
  const alphago = byDoi("10.1038/nature16961");
  assert.equal(alphago.access, "closed");
  assert.equal(alphago.url, undefined);
  assert.equal(alphago.authors, "Silver et al.");
  assert.match(accessLine(alphago), /^No free copy found/);
  // Free-copy links over http: are sent over https:.
  assert.ok(works.map(fromWork).every((r) => !r?.url || r.url.startsWith("https://")));
});

test("citations: DataCite's HTML cleaned, IEEE's [1] dropped", () => {
  assert.equal(cleanCitation("Vaswani, A., &amp; Polosukhin, I. (2017). <i>Attention Is All You Need</i> (Version 7). arXiv."), "Vaswani, A., & Polosukhin, I. (2017). Attention Is All You Need (Version 7). arXiv.");
  assert.equal(cleanCitation("[1]Y. LeCun, “Deep learning,” Nature, 2015."), "Y. LeCun, “Deep learning,” Nature, 2015.");
});

test("values: numbered across weeks, counts, empty weeks dropped, missing DOIs counted, the card week kept in range", () => {
  const list = parseList("# A\n10.1038/nature14539\n# B\n10.9999/not-in-openalex\n# C\n10.1038/nature16961\n10.1023/a:1010933404324");
  const readings = new Map<string, Reading>(works.map(fromWork).filter((r): r is Reading => !!r).map((r) => [r.doi, r]));
  const v = toValues(list, readings, new Map([["10.1038/nature14539", "LeCun, Y. (2015). Deep learning."]]), { course: "X", date: "2026-11-29", style: "apa", card: 9 });
  assert.deepEqual(v.weeks.map((w) => [w.title, w.items.map((i) => i.n)]), [["A", [1]], ["C", [2, 3]]]);
  assert.deepEqual(v.counts, { readings: 3, free: 1, accepted: 0, preprint: 1, closed: 1, missing: 1 });
  assert.equal(v.weeks[0].items[0].cite, "LeCun, Y. (2015). Deep learning.");
  assert.match(v.weeks[1].items[0].cite, /^Silver et al\. \(2016\)\. Mastering/);
  assert.equal(v.card, 1);
  assert.equal(v.style, "APA 7");
});
