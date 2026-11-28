import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BookOpen01, Image01, Mail01 } from "@untitledui/icons";
import { Logo } from "@/components/Logo";

const WRAP = "mx-auto max-w-[1200px] px-6";

export default function Home() {
  return (
    <div className="bg-paper text-ink">
      <Nav />
      <Hero />
      <Why />
      <Course />
      <Access />
      <How />
      <Outputs />
      <Faq />
      <Close />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
      <div className={`${WRAP} h-16 flex items-center gap-4 md:gap-8`}>
        <Link href="/" className="flex items-center gap-2 font-serif font-semibold text-[21px]">
          <Logo /> Coursepack
        </Link>
        <nav className="hidden md:flex gap-6 text-[15px] text-muted">
          <a href="#why" className="hover:text-ink">Why</a>
          <a href="#course" className="hover:text-ink">Example</a>
          <a href="#access" className="hover:text-ink">What the colours mean</a>
          <a href="#outputs" className="hover:text-ink">What you get</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </nav>
        <div className="flex-1" />
        <Link href="/readings" className="btn btn-ink">
          <span className="hidden sm:inline">Check your readings</span>
          <span className="sm:hidden">Start</span> <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}

const MINI: Array<[string, string, string, string]> = [
  ["LeCun, Bengio & Hinton (2015)", "Deep learning", "preprint", "Free only as a preprint, at HAL"],
  ["Jordan & Mitchell (2015)", "Machine learning: Trends, perspectives, and prospects", "closed", "No free copy found"],
  ["Breiman (2001)", "Random Forests", "free", "Free to read, at the University of Valencia's repository"],
];
const CHIP: Record<string, string> = { free: "bg-free-bg text-free", accepted: "bg-acc-bg text-acc", preprint: "bg-pre-bg text-pre", closed: "bg-closed-bg text-closed" };
const WORD: Record<string, string> = { free: "Free", accepted: "Accepted manuscript", preprint: "Preprint only", closed: "No free copy" };

function Hero() {
  return (
    <section className="border-b border-line">
      <div className={`${WRAP} pt-16 md:pt-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center`}>
        <div>
          <p className="label">For lecturers, TAs and journal clubs</p>
          <h1 className="mt-5 font-serif font-semibold text-[46px] md:text-[70px] leading-[1.02] tracking-[-0.01em]">A reading list students can actually open.</h1>
          <p className="mt-6 text-[19px] leading-relaxed text-ink-2 max-w-[560px]">
            Paste your course&apos;s DOIs, week by week. Coursepack formats each citation (APA, Chicago or IEEE) and checks whether students can read it free: the published version, the author&apos;s accepted manuscript, only a preprint, or nothing. Then the reading list, an email for students and a card for each week.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/readings" className="btn btn-ink !px-5 !py-3 !text-[16px]">
              Check your readings <ArrowRight size={17} />
            </Link>
            <a href="/landing/list.pdf" className="btn btn-line !px-5 !py-3 !text-[16px]">
              Sample reading list (PDF)
            </a>
          </div>
        </div>
        <figure className="border border-line rounded-2xl bg-paper shadow-[0_30px_70px_-34px_rgb(22_24_29/0.4)] overflow-hidden">
          <div className="px-5 py-3 border-b border-line bg-wash">
            <p className="label">MLS 210 · Week 1 and 2</p>
          </div>
          <ul className="divide-y divide-line">
            {MINI.map(([a, t, k, l]) => (
              <li key={t} className="px-5 py-4">
                <p className="font-serif text-[18px] leading-snug">{t}</p>
                <p className="text-[13.5px] text-muted">{a}</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-ink-2">
                  <span className={`chip ${CHIP[k]}`}>{WORD[k]}</span> {l}
                </p>
              </li>
            ))}
          </ul>
        </figure>
      </div>
      <div className={`${WRAP} mt-14`}>
        <figure className="rounded-t-xl border border-b-0 border-rule bg-wash p-2.5 pb-0">
          <Image src="/landing/desk.png" alt="Coursepack with a six-week course: each reading's APA citation and whether students can read it free" width={1440} height={900} priority className="w-full h-auto rounded-t-lg border border-b-0 border-line" />
        </figure>
      </div>
    </section>
  );
}

const QUOTES = [
  { q: "The article to do an assignment in class is paywalled.", who: "A student, who then asked the library", href: "https://www.reddit.com/r/mildlyinfuriating/comments/1caad4v/", where: "r/mildlyinfuriating" },
  { q: "The librarian was like nahh don’t pay. Just find a similar article and let your professor know. Professor let it slide but still insisted it was free.", who: "The same student", href: "https://www.reddit.com/r/mildlyinfuriating/comments/1caad4v/", where: "r/mildlyinfuriating" },
  { q: "If it’s behind a paywall for you, it was probably behind a paywall for them.", who: "A professor, on students' sources", href: "https://www.reddit.com/r/Professors/comments/1xlhg43/", where: "r/Professors" },
];

function Why() {
  return (
    <section id="why" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="01" eyebrow="Why" title="Free for you is not free for them.">
          On campus, the library&apos;s subscriptions open most links without anyone noticing. Students at home, on another campus or in a different course don&apos;t always get the same access. And a free copy that&apos;s only a preprint isn&apos;t quite the paper you assigned.
        </Head>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {QUOTES.map((x) => (
            <blockquote key={x.q} className="bg-paper border border-line rounded-xl p-6 flex flex-col">
              <p className="font-serif text-[20px] leading-snug flex-1">&ldquo;{x.q}&rdquo;</p>
              <footer className="mt-5 text-[14px] text-muted">
                {x.who}.{" "}
                <a className="underline underline-offset-2 hover:text-ink" href={x.href}>
                  {x.where}
                </a>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Course() {
  return (
    <section id="course" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid lg:grid-cols-[1fr_1fr] gap-12 items-center`}>
        <Head n="02" eyebrow="A real course" title="Eleven classic papers. Three have no free copy.">
          A sample six-week machine learning course, checked against OpenAlex on 29 November 2026. Breiman&apos;s Random Forests and Jobin&apos;s AI ethics review are free in their published form, and Rudin&apos;s paper as the accepted manuscript. LeCun, Bengio and Hinton&apos;s Deep learning, and three more, are free only as preprints. AlphaGo, ResNet and Jordan and Mitchell&apos;s review: no free copy found.
        </Head>
        <Image src="/landing/list.png" alt="The reading list PDF, page 1" width={1241} height={1754} className="w-full max-w-[520px] mx-auto h-auto rounded-xl border border-line shadow-[0_24px_60px_-34px_rgb(22_24_29/0.4)]" />
      </div>
    </section>
  );
}

const ACCESS: Array<[string, string, string]> = [
  ["free", "Free", "The published version is free: in an open access journal, or open on the publisher's page."],
  ["accepted", "Accepted manuscript", "The author's peer-reviewed text, in a repository, before the publisher's editing and layout."],
  ["preprint", "Preprint only", "The version submitted before peer review (often on arXiv). Fine to read; cite the published one."],
  ["closed", "No free copy", "OpenAlex found no free, legal full text. Use the library's access, or put a copy on the course page where that's allowed."],
];

function Access() {
  return (
    <section id="access" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="03" eyebrow="What the colours mean" title="Not just free or not: which version is free.">
          OpenAlex counts a work as open access when there&apos;s a URL where anyone can read the full text without paying or logging in (ResearchGate and SSRN don&apos;t count). When there are several free copies it picks the best: publisher before repository, then published before accepted before submitted.
        </Head>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACCESS.map(([k, t, d]) => (
            <div key={k} className="bg-paper border border-line rounded-xl p-6">
              <span className={`chip ${CHIP[k]}`}>{t}</span>
              <p className="mt-3 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-muted">
          Source:{" "}
          <a className="underline underline-offset-2 hover:text-ink" href="https://help.openalex.org/data/works/open-access/">
            OpenAlex, Open access
          </a>
          .
        </p>
      </div>
    </section>
  );
}

function How() {
  const steps = [
    ["Paste the DOIs", "Week by week, in any form. A note after a DOI (“| optional”) goes on the list."],
    ["Pick the style", "APA 7, Chicago author-date or IEEE, formatted by the DOI's registrar, not guessed."],
    ["See what's free", "Each reading's best free copy, its version, and where it's hosted. The ones with none are listed for the library."],
    ["Share it", "The PDF for the course page, the email at the start of term, a card for each week's announcement."],
  ];
  return (
    <section className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="04" eyebrow="How it works" title="DOIs in. A reading list out." />
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t-4 border-indigo pt-5">
              <span className="font-serif font-semibold text-[36px] leading-none text-indigo">{i + 1}</span>
              <h3 className="mt-2 font-bold text-[18px]">{t}</h3>
              <p className="mt-2 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Outputs() {
  return (
    <section id="outputs" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="05" eyebrow="What you get" title="A reading list, an email and a week card.">
          Three Hyper Elements templates, rendered in your browser or from the command line.
        </Head>
        <div className="mt-12 grid md:grid-cols-12 gap-4">
          <Tile className="md:col-span-5 md:row-span-2" icon={<BookOpen01 size={17} />} name="The reading list" note="A4 PDF · citations, access, free links, a list for the library">
            <Image src="/landing/list.png" alt="The reading list PDF" width={1241} height={1754} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <Tile className="md:col-span-7" icon={<Image01 size={17} />} name="The week card" note="1200 × 630 PNG for the course page or the announcement">
            <Image src="/landing/card.png" alt="Week 6 readings card" width={1200} height={630} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <Tile className="md:col-span-7" icon={<Mail01 size={17} />} name="The email for students" note="Every reading linked to a copy they can open">
            <div className="h-[300px] overflow-hidden rounded-lg border border-line bg-wash">
              <Image src="/landing/note.png" alt="Email: the readings for MLS 210" width={745} height={980} className="w-full h-auto" />
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({ className = "", icon, name, note, children }: { className?: string; icon: ReactNode; name: string; note: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 bg-paper border border-line rounded-2xl p-5 md:p-6 flex flex-col gap-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid place-items-center size-10 shrink-0 rounded-lg bg-indigo text-white">{icon}</span>
        <div className="min-w-0">
          <p className="font-serif font-semibold text-[19px] leading-tight">{name}</p>
          <p className="text-[13px] text-muted">{note}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

const FAQ = [
  ["Where do the free copies come from?", "OpenAlex, the open catalogue of about 322 million scholarly works. It checks journals against the Directory of Open Access Journals, publisher pages and repositories, and links the best free copy it finds."],
  ["And the citations?", "Each DOI's registrar formats it: Crossref for most journals, DataCite for arXiv and datasets, through doi.org, in the CSL style you pick. Coursepack doesn't rebuild citations from names, so they come out as the publisher's metadata says."],
  ["“No free copy found”, but my library has it.", "Exactly: it means no free, legal copy on the open web, which is what students without your library's login will see. Those readings are listed at the end of the PDF for the library."],
  ["Is a preprint good enough?", "To read, usually yes. But wording, figures and results can change in peer review, so students should cite the published version. The list says which is which."],
  ["What if a DOI isn't found?", "It's left off the list and counted, so you can check it. Books and chapters without DOIs can't be checked this way."],
  ["Is anything stored?", "No. Your browser asks OpenAlex and doi.org, and makes the PDF, email and card itself."],
] as const;

function Faq() {
  return (
    <section id="faq" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid md:grid-cols-[360px_1fr] gap-12`}>
        <div className="md:sticky md:top-28 self-start">
          <Head n="06" eyebrow="FAQ" title="Before the first class." />
        </div>
        <div className="border-t-2 border-indigo">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-bold text-[18px]">
                {q}
                <span className="grid place-items-center size-8 shrink-0 rounded-md bg-acc-bg text-indigo text-[18px] font-bold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] text-ink-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <>
      <section className="bg-indigo text-white">
        <div className={`${WRAP} py-16 md:py-20 grid md:grid-cols-[1fr_auto] gap-8 items-end`}>
          <div>
            <p className="label !text-white/70">07 · Start</p>
            <h2 className="mt-3 font-serif font-semibold text-[42px] md:text-[62px] leading-[1.03] max-w-[780px]">Know which readings will hit a paywall before your students do.</h2>
          </div>
          <Link href="/readings" className="btn bg-white !text-indigo hover:bg-white/90 !px-6 !py-3.5 !text-[16px]">
            Check your readings <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <footer className={`${WRAP} py-10 flex flex-col md:flex-row gap-3 justify-between text-[13.5px] text-muted`}>
        <span className="flex items-center gap-2 font-serif font-semibold text-[19px] text-ink">
          <Logo size={22} /> Coursepack
        </span>
        <p className="max-w-[720px] md:text-right">
          Built with{" "}
          <a className="underline underline-offset-2 hover:text-ink inline-flex items-center gap-0.5" href="https://github.com/hyper-elements/hyper-elements">
            Hyper Elements <ArrowUpRight size={12} />
          </a>
          . Open access data from OpenAlex (CC0); citations from Crossref and DataCite via doi.org. The sample course is made up; the papers are real.
        </p>
      </footer>
    </>
  );
}

function Head({ n, eyebrow, title, children }: { n: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[820px]">
      <p className="label">
        <span className="text-indigo">{n}</span> · {eyebrow}
      </p>
      <h2 className="mt-4 font-serif font-semibold text-[40px] md:text-[56px] leading-[1.04]">{title}</h2>
      {children ? <p className="mt-5 text-[18px] leading-relaxed text-ink-2">{children}</p> : null}
    </div>
  );
}
