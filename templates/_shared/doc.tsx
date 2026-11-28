/**
 * What every Coursepack template shares: the fields (the course, the counts, each week's readings with their citation
 * and how students can read them) and a library look: Newsreader for citations, Public Sans for the rest, an indigo
 * rule, access marked by colour.
 */
import { Column, Text, defineTheme, prop } from "@hyper-elements/react";
import sample from "./example.ts";

export const fields = {
  course: prop.text({ label: "Course", required: true, maxLength: 80 }),
  term: prop.text({ label: "Term", maxLength: 40 }),
  by: prop.text({ label: "Lecturer", maxLength: 60 }),
  date: prop.date({ label: "Checked on", required: true }),
  note: prop.text({ label: "Note for students", maxLength: 300 }),
  style: prop.text({ label: "Citation style", required: true, maxLength: 30 }),
  counts: prop.object(
    {
      readings: prop.number({ label: "Readings", required: true, min: 0, integer: true }),
      free: prop.number({ label: "Free (published version)", required: true, min: 0, integer: true }),
      accepted: prop.number({ label: "Free (accepted manuscript)", required: true, min: 0, integer: true }),
      preprint: prop.number({ label: "Free only as a preprint", required: true, min: 0, integer: true }),
      closed: prop.number({ label: "No free copy found", required: true, min: 0, integer: true }),
      missing: prop.number({ label: "DOIs not found", required: true, min: 0, integer: true }),
    },
    { label: "Counts", required: true },
  ),
  weeks: prop.list(
    prop.object(
      {
        title: prop.text({ label: "Week", required: true, maxLength: 80 }),
        items: prop.list(
          prop.object(
            {
              n: prop.number({ label: "Number", required: true, min: 1, integer: true }),
              cite: prop.text({ label: "Citation", required: true, maxLength: 600 }),
              title: prop.text({ label: "Title", required: true, maxLength: 200 }),
              short: prop.text({ label: "Authors and year", required: true, maxLength: 90 }),
              access: prop.choice(["free", "accepted", "preprint", "closed"], { label: "Access", required: true }),
              line: prop.text({ label: "How to read it", required: true, maxLength: 200 }),
              url: prop.link({ label: "Free copy" }),
              doi: prop.link({ label: "DOI", required: true }),
              note: prop.text({ label: "Note", maxLength: 80 }),
            },
            { label: "Reading" },
          ),
          { label: "Readings", max: 12 },
        ),
      },
      { label: "Week" },
    ),
    { label: "Weeks", max: 16 },
  ),
  card: prop.number({ label: "Week on the card (0 = first)", required: true, min: 0, max: 15, integer: true }),
};

export type Item = { n: number; cite: string; title: string; short: string; access: "free" | "accepted" | "preprint" | "closed"; line: string; url?: string; doi: string; note?: string };
export type Values = { course: string; term?: string; by?: string; date: string; note?: string; style: string; counts: { readings: number; free: number; accepted: number; preprint: number; closed: number; missing: number }; weeks: Array<{ title: string; items: Item[] }>; card: number };

/** The sample: a made-up six-week course with eleven real papers. */
export const example = sample as unknown as Values;

/* ---------- look ---------- */

export const INK = "#16181D";
export const INK2 = "#3B4048";
export const MUTED = "#5E6570";
export const LINE = "#E1E4E8";
export const WASH = "#F4F5F7";
export const PAPER = "#FFFFFF";
export const INDIGO = "#2B3A8C";
export const ACCESS = {
  free: { bg: "#E2F3E8", ink: "#16613A", word: "Free" },
  accepted: { bg: "#E4ECFA", ink: "#24479B", word: "Accepted manuscript" },
  preprint: { bg: "#EEE6FA", ink: "#5A338F", word: "Preprint only" },
  closed: { bg: "#FCEBD2", ink: "#7E4500", word: "No free copy" },
} as const;

export const SERIF = "Newsreader, Georgia, serif";
export const SANS = "'Public Sans', 'Helvetica Neue', Arial, sans-serif";

export const FONT_FILES = [
  { family: "Newsreader", src: "../fonts/Newsreader-400.ttf", weight: 400 },
  { family: "Newsreader", src: "../fonts/Newsreader-400i.ttf", weight: 400, style: "italic" as const },
  { family: "Newsreader", src: "../fonts/Newsreader-600.ttf", weight: 600 },
  { family: "Public Sans", src: "../fonts/PublicSans-400.ttf", weight: 400 },
  { family: "Public Sans", src: "../fonts/PublicSans-500.ttf", weight: 500 },
  { family: "Public Sans", src: "../fonts/PublicSans-700.ttf", weight: 700 },
];
// The email loads its fonts from a CDN (Fontsource, OFL); clients that block web fonts fall back to Georgia/Arial.
const CDN = "https://cdn.jsdelivr.net/npm/@fontsource";
export const FONT_URLS = [
  { family: "Newsreader", src: `${CDN}/newsreader@5.3.0/files/newsreader-latin-600-normal.woff2`, weight: 600 },
  { family: "Public Sans", src: `${CDN}/public-sans@5.3.0/files/public-sans-latin-400-normal.woff2`, weight: 400 },
  { family: "Public Sans", src: `${CDN}/public-sans@5.3.0/files/public-sans-latin-700-normal.woff2`, weight: 700 },
];

export const theme = defineTheme({
  colors: { background: WASH, foreground: INK, primary: INDIGO, primaryForeground: PAPER, muted: MUTED, border: LINE, paper: PAPER },
  fonts: { body: SANS, heading: SERIF },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.5 },
  elements: { Heading: { fontWeight: 600, lineHeight: 1.2, by: { level: { 1: { fontSize: 29, mobile: { fontSize: 25 } }, 2: { fontSize: 20 } } } } },
  styles: {
    label: { fontFamily: SANS, fontWeight: 700, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED },
    card: { backgroundColor: PAPER, padding: 26, gap: 16, border: `1px solid ${LINE}` },
  },
});

export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** An access chip, sized to its word. */
export function Chip({ access, size }: { access: Item["access"]; size: number }) {
  const a = ACCESS[access];
  return (
    <Column style={{ width: Math.ceil(a.word.length * size * 0.6 + size * 1.3), backgroundColor: a.bg, padding: [Math.round(size * 0.12), Math.round(size * 0.55)] }}>
      <Text style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, color: a.ink }}>{a.word}</Text>
    </Column>
  );
}
