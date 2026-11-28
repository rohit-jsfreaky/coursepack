"use client";

import NextLink from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, ArrowUpRight, BookOpen01, Download01, Image01, Mail01, XClose } from "@untitledui/icons";
import { STYLES, citeRequest, fromWork, openAlexUrl, parseList, toValues, type Reading, type Style } from "../../templates/_shared/pack.ts";
import { renderLocal } from "@/lib/render-local";
import { SAMPLE, SAMPLE_LIST } from "@/lib/sample";
import { Logo } from "./Logo";

type Out = "list" | "note" | "card";
const OUTS: Array<{ key: Out; label: string; icon: ReactNode; file: string }> = [
  { key: "list", label: "Reading list", icon: <BookOpen01 size={16} />, file: "reading-list.pdf" },
  { key: "note", label: "Email", icon: <Mail01 size={16} />, file: "readings.html" },
  { key: "card", label: "Week card", icon: <Image01 size={16} />, file: "week-readings.png" },
];
const today = () => new Date().toISOString().slice(0, 10);
const CHIP: Record<string, string> = { free: "bg-free-bg text-free", accepted: "bg-acc-bg text-acc", preprint: "bg-pre-bg text-pre", closed: "bg-closed-bg text-closed" };
const WORD: Record<string, string> = { free: "Free", accepted: "Accepted manuscript", preprint: "Preprint only", closed: "No free copy" };

// Citations, fetched once per DOI and style for the session. Crossref rate-limits bursts (and its 429s carry no CORS
// header), so three at a time, each tried twice.
const citeCache = new Map<string, string>();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function citeOne(doi: string, style: Style) {
  const k = `${style}|${doi}`;
  if (citeCache.has(k)) return citeCache.get(k);
  const { url, headers } = citeRequest(doi, style);
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await fetch(url, { headers }).then((r) => (r.ok ? r.text() : undefined)).catch(() => undefined);
    if (text) {
      citeCache.set(k, text);
      return text;
    }
    await wait(1200);
  }
  return undefined;
}
async function citeAll(dois: string[], style: Style) {
  const out: Array<string | undefined> = new Array(dois.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < dois.length) {
        const i = next++;
        out[i] = await citeOne(dois[i], style);
      }
    }),
  );
  return out;
}

export function Desk() {
  const [text, setText] = useState("");
  const [list, setList] = useState<ReturnType<typeof parseList> | null>(null);
  const [readings, setReadings] = useState<Map<string, Reading>>(new Map());
  const [cites, setCites] = useState<Map<string, string>>(new Map());
  const [style, setStyle] = useState<Style>("apa");
  const [meta, setMeta] = useState({ course: "", term: "", by: "", note: "", card: 0 });
  const [sheet, setSheet] = useState<Out | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(src: string, sample = false) {
    setBusy(true);
    setError(null);
    try {
      const l = parseList(src);
      if (!l.items.length) throw new Error("No DOIs found. Paste them one per line: 10.1038/nature14539, doi.org links or doi: work.");
      const got = new Map<string, Reading>();
      const c = new Map<string, string>();
      if (sample) {
        // The saved answers stand in for the live APIs, so the sample always shows what it showed on 29 Nov 2026.
        const [oa, apa] = await Promise.all([fetch("/samples/openalex.json").then((r) => r.json()), fetch("/samples/citations-apa.json").then((r) => r.json())]);
        for (const w of oa.results) {
          const r = fromWork(w);
          if (r) got.set(r.doi, r);
        }
        for (const [k, v] of Object.entries(apa as Record<string, string>)) c.set(k, v);
        setStyle("apa");
      } else {
        for (let i = 0; i < l.items.length; i += 50) {
          const r = await fetch(openAlexUrl(l.items.slice(i, i + 50).map((x) => x.doi)));
          if (!r.ok) throw new Error(`OpenAlex answered ${r.status}. Try again in a minute.`);
          for (const w of (await r.json()).results) {
            const x = fromWork(w);
            if (x) got.set(x.doi, x);
          }
        }
        const texts = await citeAll(l.items.map((x) => x.doi), style);
        l.items.forEach((x, i) => texts[i] && c.set(x.doi, texts[i]!));
      }
      setList(l);
      setReadings(got);
      setCites(c);
      setText(src);
      setMeta(sample ? { course: SAMPLE.course, term: SAMPLE.term, by: SAMPLE.by, note: SAMPLE.note, card: SAMPLE.card } : { course: "", term: "", by: "", note: "", card: 0 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function restyle(s: Style) {
    setStyle(s);
    if (!list) return;
    const texts = await citeAll(list.items.map((x) => x.doi), s);
    setCites(new Map(list.items.flatMap((x, i) => (texts[i] ? [[x.doi, texts[i]!] as [string, string]] : []))));
  }

  const values = useMemo(() => (list ? toValues(list, readings, cites, { ...meta, date: today(), style }) : null), [list, readings, cites, meta, style]);

  if (!list || !values) return <Start text={text} setText={setText} busy={busy} error={error} load={load} />;
  const missing = list.items.filter((i) => !readings.has(i.doi)).map((i) => i.doi);

  return (
    <div className="min-h-dvh flex flex-col bg-wash">
      <header className="h-14 shrink-0 bg-paper border-b border-line flex items-center gap-3 px-4 md:px-6">
        <NextLink href="/" className="flex items-center gap-2 font-serif font-semibold text-[20px]" aria-label="Coursepack home">
          <Logo /> <span className="max-[420px]:hidden">Coursepack</span>
        </NextLink>
        <div className="flex-1" />
        <div className="flex gap-1.5">
          {OUTS.map((o) => (
            <button key={o.key} className={`btn !py-1.5 max-lg:!px-2.5 ${o.key === "list" ? "btn-ink" : "btn-line"}`} onClick={() => setSheet(o.key)} aria-label={o.label}>
              {o.icon} <span className="hidden lg:inline">{o.label}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-line !py-1.5 max-sm:!px-2.5" onClick={() => setList(null)} aria-label="Edit the list">
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Edit list</span>
        </button>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[1240px] px-4 md:px-6 py-6 grid lg:grid-cols-[300px_1fr] gap-6 items-start">
        <aside className="space-y-4 lg:sticky lg:top-6">
          <section className="bg-paper border border-line rounded-lg p-4 space-y-3">
            <p className="label">The course</p>
            {(
              [
                ["course", "Course", 80],
                ["term", "Term", 40],
                ["by", "Lecturer", 60],
              ] as const
            ).map(([k, l, max]) => (
              <label key={k} className="block">
                <span className="text-[12.5px] font-bold text-ink-2">{l}</span>
                <input className="input mt-1 !py-1.5 !text-[14px]" maxLength={max} value={meta[k]} onChange={(e) => setMeta({ ...meta, [k]: e.target.value })} />
              </label>
            ))}
            <label className="block">
              <span className="text-[12.5px] font-bold text-ink-2">Note for students</span>
              <textarea className="input mt-1 !text-[14px] h-20" maxLength={300} value={meta.note} onChange={(e) => setMeta({ ...meta, note: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[12.5px] font-bold text-ink-2">Citation style</span>
                <select className="input mt-1 !py-1.5 !text-[14px]" value={style} onChange={(e) => restyle(e.target.value as Style)}>
                  {Object.entries(STYLES).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12.5px] font-bold text-ink-2">Week card</span>
                <select className="input mt-1 !py-1.5 !text-[14px]" value={values.card} onChange={(e) => setMeta({ ...meta, card: Number(e.target.value) })}>
                  {values.weeks.map((w, i) => (
                    <option key={w.title} value={i}>
                      {w.title.slice(0, 24)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
          <section className="bg-paper border border-line rounded-lg p-4 space-y-1.5 text-[14px]">
            <p className="label">Can students read them?</p>
            {(["free", "accepted", "preprint", "closed"] as const).map((k) => (
              <p key={k} className="flex justify-between">
                <span className={`chip ${CHIP[k]}`}>{WORD[k]}</span> <b>{values.counts[k]}</b>
              </p>
            ))}
            {missing.length ? <p className="text-[12.5px] text-closed pt-1 break-all">{`Not in OpenAlex: ${missing.join(", ")}`}</p> : null}
          </section>
        </aside>

        <main className="min-w-0 space-y-4">
          {values.weeks.map((w) => (
            <section key={w.title} className="bg-paper border border-line rounded-lg">
              <h2 className="px-5 pt-4 pb-2 font-serif font-semibold text-[20px]">{w.title}</h2>
              <ol className="divide-y divide-line">
                {w.items.map((it) => (
                  <li key={it.n} className="px-5 py-3 flex gap-3">
                    <span className="font-serif font-semibold text-indigo w-6 shrink-0">{it.n}</span>
                    <div className="min-w-0 space-y-1.5">
                      <p className="font-serif text-[16px] leading-snug break-words">{it.note ? `${it.cite} (${it.note})` : it.cite}</p>
                      <p className="text-[13.5px] text-ink-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={`chip ${CHIP[it.access]}`}>{WORD[it.access]}</span>
                        <span>{it.line}</span>
                        {it.url ? (
                          <a href={it.url} target="_blank" rel="noreferrer" className="font-bold text-indigo inline-flex items-center gap-0.5">
                            Free copy <ArrowUpRight size={13} />
                          </a>
                        ) : null}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </main>
      </div>

      {sheet ? <Sheet out={sheet} setOut={setSheet} values={values} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

/* ---------- start ---------- */

function Start({ text, setText, busy, error, load }: { text: string; setText: (s: string) => void; busy: boolean; error: string | null; load: (t: string, sample?: boolean) => void }) {
  return (
    <div className="min-h-dvh grid place-items-center p-4 md:p-8 bg-wash">
      <div className="w-full max-w-[640px] bg-paper border border-line rounded-xl overflow-hidden shadow-[0_30px_60px_-34px_rgb(22_24_29/0.35)]">
        <div className="p-6 md:p-8 border-b border-line">
          <NextLink href="/" className="flex items-center gap-2 font-serif font-semibold text-[20px]">
            <Logo /> Coursepack
          </NextLink>
          <h1 className="mt-6 font-serif font-semibold text-[32px] md:text-[38px] leading-[1.1]">Which readings?</h1>
          <p className="mt-2 text-[15px] text-muted leading-relaxed">One DOI a line, in any form (10.1038/…, doi.org links, doi:…). Start a week with “#” or “Week …”. Add “| optional” or any short note after a DOI. Your browser asks OpenAlex and doi.org directly.</p>
        </div>
        <div className="p-6 md:p-8 space-y-3">
          <textarea className="input h-48 !text-[13.5px] font-mono" value={text} onChange={(e) => setText(e.target.value)} placeholder={"# Week 1 · Foundations\nhttps://doi.org/10.1038/nature14539\n10.1126/science.aaa8415 | optional\n# Week 2 · …"} aria-label="Readings" />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ink" disabled={busy || !text.trim()} onClick={() => load(text)}>
              Check the readings
            </button>
            <button className="btn btn-line" disabled={busy} onClick={() => load(SAMPLE_LIST, true)}>
              Sample: a six-week course
            </button>
          </div>
          {busy ? <p className="text-[13px] text-muted">Asking OpenAlex and doi.org…</p> : null}
          {error ? (
            <p className="text-[13.5px] text-closed flex gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------- outputs ---------- */

function Sheet({ out, setOut, values, onClose }: { out: Out; setOut: (o: Out) => void; values: ReturnType<typeof toValues>; onClose: () => void }) {
  const [view, setView] = useState<{ url?: string; html?: string; issues?: string[] } | null>(null);
  const key = JSON.stringify(values);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const res = await renderLocal({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ output: out, values }) });
      const type = res.headers.get("Content-Type") ?? "";
      const next = type.includes("json")
        ? await res.json().then((j) => (res.ok ? { html: j.html as string } : { issues: (j.diagnostics ?? [{ message: j.error }]).map((d: { message: string; path?: string }) => `${d.path ? `${d.path.replace(/^values\./, "")}: ` : ""}${d.message}`) }))
        : { url: URL.createObjectURL(await res.blob()) };
      if (!alive) return;
      setView((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return next;
      });
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, key]);

  function download() {
    if (!view || view.issues) return;
    const a = document.createElement("a");
    a.href = view.url ?? URL.createObjectURL(new Blob([view.html ?? ""], { type: "text/html" }));
    a.download = `${values.course.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}-${OUTS.find((o) => o.key === out)!.file}`;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35" onClick={onClose}>
      <div className="w-full md:w-[min(1040px,94vw)] h-full bg-paper flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="h-14 shrink-0 border-b border-line flex items-center gap-1 sm:gap-2 px-3 sm:px-5">
          {OUTS.map((o) => (
            <button key={o.key} onClick={() => o.key !== out && (setOut(o.key), setView(null))} className={`px-2.5 sm:px-3 py-1.5 rounded-md text-[14px] font-semibold whitespace-nowrap ${out === o.key ? "bg-indigo text-white" : "text-muted hover:text-ink"}`}>
              <span className="sm:hidden">{o.label.split(" ")[0]}</span>
              <span className="max-sm:hidden">{o.label}</span>
            </button>
          ))}
          <div className="flex-1" />
          <button className="btn btn-ink max-sm:!px-2.5" onClick={download} disabled={!view || !!view.issues} aria-label="Download">
            <Download01 size={16} /> <span className="hidden sm:inline">Download</span>
          </button>
          <button className="text-muted hover:text-ink ml-1" onClick={onClose} aria-label="Close">
            <XClose size={20} />
          </button>
        </div>
        <div className="flex-1 min-h-0 bg-wash flex">
          {view?.issues ? (
            <div className="m-6 rounded-lg bg-closed-bg p-4 space-y-1 self-start">
              <p className="font-semibold text-closed text-[14px]">The template refused these values</p>
              {view.issues.map((m) => (
                <p key={m} className="text-[13px]">
                  {m}
                </p>
              ))}
            </div>
          ) : view?.url && out === "list" ? (
            <iframe title="Reading list" src={view.url} className="flex-1" />
          ) : view?.url ? (
            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.url} alt="This week's readings card" className="max-h-full max-w-full object-contain border border-line rounded-lg shadow-lg" />
            </div>
          ) : view?.html ? (
            <iframe title="Readings email" srcDoc={view.html} className="flex-1 bg-white" />
          ) : (
            <p className="m-auto text-[14px] text-muted">Rendering with Hyper Elements…</p>
          )}
        </div>
      </div>
    </div>
  );
}
