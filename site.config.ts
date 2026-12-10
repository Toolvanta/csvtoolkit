import type { SiteConfig } from "#shared/seo";

// Project #125 · Data & Business Records · local: http://localhost:4125
// Set ready: true on a tool once it is built; only ready tools go in the menu and sitemap.
export const site: SiteConfig = {
  name: "CSV Toolkit",
  tagline: "Free CSV Toolkit tools that run in your browser",
  description: "CSV Toolkit: Large CSV Viewer & Editor, CSV Cleaner, Merge & Join, Splitter, Date Normalizer, Regex Column Extractor. Free tools that run in your browser — your files never leave your device.",
  url: "https://csvbench.netlify.app",
  theme: { accent: "#3bc9db" },
  tools: [
    { slug: "", name: "Large CSV Viewer & Editor", description: "Large CSV Viewer & Editor. Free, private and runs in your browser — nothing is uploaded." },
    { slug: "csv-cleaner", name: "CSV Cleaner", description: "CSV Cleaner. Free, private and runs in your browser — nothing is uploaded." },
    { slug: "merge-and-join", name: "Merge & Join", description: "Merge & Join. Free, private and runs in your browser — nothing is uploaded." },
    { slug: "splitter", name: "Splitter", description: "Splitter. Free, private and runs in your browser — nothing is uploaded." },
    { slug: "date-normalizer", name: "Date Normalizer", description: "Date Normalizer. Free, private and runs in your browser — nothing is uploaded." },
    { slug: "regex-column-extractor", name: "Regex Column Extractor", description: "Regex Column Extractor. Free, private and runs in your browser — nothing is uploaded." },
  ],
};
