// The sample: a made-up six-week course using eleven real papers. OpenAlex's records and the APA citations doi.org
// returned for them are saved in public/samples/ (read 29 Nov 2026).
export const SAMPLE_LIST = [
  "# Week 1 · What learning machines do",
  "https://doi.org/10.1038/nature14539",
  "10.1126/science.aaa8415 | skim the first half",
  "# Week 2 · Trees and forests",
  "doi:10.1023/A:1010933404324",
  "# Week 3 · Deep networks",
  "10.1109/CVPR.2016.90",
  "https://doi.org/10.48550/arXiv.1706.03762",
  "# Week 4 · Games and search",
  "10.1038/nature16961",
  "# Week 5 · When models decide about people",
  "10.1126/science.aax2342",
  "10.1038/s42256-019-0048-x",
  "# Week 6 · Documenting data and models",
  "10.1145/3458723",
  "10.1145/3287560.3287596",
  "10.1038/s42256-019-0088-2 | optional",
].join("\n");
export const SAMPLE = { course: "MLS 210: Machine Learning and Society", term: "Spring 2027", by: "Dr. A. Rivera (sample)", note: "Read before the seminar. Anything marked \"no free copy\" is on the course page under Readings.", style: "apa" as const, card: 5 };
