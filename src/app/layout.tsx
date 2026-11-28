import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const serif = localFont({
  src: [
    { path: "../../fonts/Newsreader-400.ttf", weight: "400" },
    { path: "../../fonts/Newsreader-400i.ttf", weight: "400", style: "italic" },
    { path: "../../fonts/Newsreader-600.ttf", weight: "600" },
  ],
  variable: "--font-newsreader",
});
const sans = localFont({
  src: [
    { path: "../../fonts/PublicSans-400.ttf", weight: "400" },
    { path: "../../fonts/PublicSans-500.ttf", weight: "500" },
    { path: "../../fonts/PublicSans-700.ttf", weight: "700" },
  ],
  variable: "--font-publicsans",
});

export const metadata: Metadata = {
  title: "Coursepack · A reading list students can actually open",
  description: "Paste your course's DOIs, week by week: get each citation in APA, Chicago or IEEE and whether students can read it free, as a reading list PDF, an email for students and a week card. Built with Hyper Elements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
