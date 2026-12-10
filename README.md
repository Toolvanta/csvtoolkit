# CSV Toolkit (csvbench.netlify.app)

CSV Toolkit opens, cleans, joins, splits and fixes CSV files that are too big or too messy for a spreadsheet, entirely in the browser. It is for analysts, accountants, shop owners and developers who get exports from a POS, a bank, a marketplace seller panel or a form tool and need them usable in minutes, without uploading customer data anywhere. This README is the build prompt: an agent given only this file should be able to finish the site to the standard below.

## 1. Project at a glance

| Item | Value |
|---|---|
| Folder | `.` (repo root) (live domain is csvbench, the folder name stays) |
| Live URL | https://csvbench.netlify.app |
| Category | C. Developer & Data |
| Sister projects | JSON & Data Converter (jsonbench, folder `jsonstudio`), Developer Code Converters (codeconvert), Developer and Text Utilities (devutils), SEO Toolkit (seokit) |
| Local dev port | 4125 (`npm run dev`, then http://localhost:4125) |
| Tools ready | 0 of 6 (all coming soon; the live site shows the shared coming-soon page) |
| Audience 1: business analysts and operations staff | People in small and mid-size companies who pull a 300 MB orders export and find that Excel stops at 1,048,576 rows or freezes on open |
| Audience 2: accountants and finance staff | People reconciling bank statement CSVs, payroll exports and ledger dumps, who fight date formats (03/04/2026 meaning March or April), thousands separators and leading zeros on account numbers |
| Audience 3: online sellers and marketers | Shop owners and marketing staff cleaning contact lists, merging marketplace order exports with courier files, and splitting a list per city or per sales rep |
| Audience 4: developers and data people | Engineers who need to look inside a CSV quickly, check encoding and delimiter problems, extract fields with a regex, or prepare a clean file for an import, and do not want to write a one-off script |
| One-line promise | Open a million-row CSV in seconds, fix it with clear steps, and save a clean file, with no upload and no row limit beyond your device's memory |

## 2. Prompt for the AI agent

You are building CSV Toolkit, a static website at csvbench.netlify.app with six tools for working with CSV files in the browser: a large CSV viewer and editor, a CSV cleaner, merge and join, a splitter, a date normalizer and a regex column extractor.

Your users are analysts, accountants, online sellers, marketers and developers. Their files come from POS systems, banks, marketplace seller panels, CRMs, Google Forms and databases. The files are often large (100 MB to over 1 GB), use odd encodings (UTF-8 with a BOM, UTF-16 from Excel, Windows-1252, Windows-1256 for Arabic), have semicolons instead of commas, mix date formats, and carry personal data that must not be uploaded to a stranger's server.

The standard to beat is the desktop spreadsheet that refuses files over a million rows, the online CSV tools that upload your file to their server and cap it at a few megabytes, and the paid desktop CSV editors. Beat them with streaming parsing in Web Workers, a virtualized grid that scrolls a million rows smoothly, honest progress bars, every change shown before it is applied, reusable cleaning recipes, and exports that open correctly in Excel.

Hard constraints:

- Browser only. No server, no uploads, no database, no paid API. Files are read with `File.slice` and streams, parsed in Web Workers, and written back with the File System Access API where available or chunked Blobs where not.
- Next.js static export (`output: "export"`). Page content renders at build time; tools are client components.
- English plus 10 languages (es, pt, fr, de, ru, ar, ur, hi, id, zh), including locale-aware number and date parsing as described in section 6.
- The identity in section 5: Archivo and Roboto Mono, brand colour #16A34A, the dashboard layout and the bent-comma cell corner.
- Technical SEO from section 7 and on-page SEO from section 8.
- The quality bar in section 9: no AI-sounding copy, no em or en dashes, typed code, tests on real worked examples.

Order of work: build the shared CSV engine in `lib/csv/` first (encoding sniffing, delimiter detection, a streaming RFC 4180 parser with a row offset index, a writer with Excel-safe options, worker messaging with progress and cancel) with tests against tricky fixture files. Then build the large viewer and editor on `/` and set `ready: true`. Then the cleaner, splitter, merge and join, date normalizer and regex extractor. Add locales once the first three tools are finished. Finish with the logo, OG images, Lighthouse and a memory test on a 1 GB file.

## 3. Tools and features

| Tool | Route | Status | Priority |
|---|---|---|---|
| Large CSV Viewer & Editor | `/` | Coming soon | P1 |
| CSV Cleaner | `/csv-cleaner/` | Coming soon | P1 |
| Splitter | `/splitter/` | Coming soon | P1 |
| Merge & Join | `/merge-and-join/` | Coming soon | P2 |
| Date Normalizer | `/date-normalizer/` | Coming soon | P2 |
| Regex Column Extractor | `/regex-column-extractor/` | Coming soon | P3 |

No tool is finished. Every route is a placeholder rendering the shared `ToolPage` with a "Coming soon" line.

### Shared CSV engine (used by every tool)

- **Reading.** The file is read in 4 MB chunks with `File.slice` inside a Web Worker. The worker reports bytes read, rows parsed and rows per second every 200 ms, and stops on Cancel.
- **Encoding.** Sniff the BOM (UTF-8, UTF-16 LE, UTF-16 BE); otherwise test the first 64 KB as UTF-8 and fall back to Windows-1252, with a picker for Windows-1256 (Arabic), Windows-1251 (Cyrillic), ISO-8859-1, Shift_JIS and GB18030, all decoded with `TextDecoder`. The detected encoding is shown with a "Looks wrong? Change it" control that re-decodes without re-reading the whole file twice where possible.
- **Delimiter and quoting.** Detect comma, semicolon, tab or pipe from the first 200 lines by consistency of field counts; quote character double quote or single quote; escaped quotes as `""` or backslash; line endings LF, CRLF or CR; an optional `sep=;` first line (written by Excel in some locales) is honoured and removed.
- **Parser.** A streaming RFC 4180 state machine that handles quoted fields with line breaks and records the byte offset of every 1,000th row in a typed array, so any row can be found again without keeping the whole text in memory. The existing non-streaming parser in `apps/jsonstudio/lib/dc/csv.ts` (`detectDelimiter`, `parseCsvRows`, `stripBom`, `escapeCsvField`) is a useful reference; move shared logic into a package rather than copying it between apps.
- **Ragged rows.** Rows with too few fields are padded and rows with too many are flagged; both are listed in a Problems panel with row numbers.
- **Writing.** Output delimiter, quote style (as needed or all), line endings, UTF-8 with or without BOM (with BOM is the default for "Open in Excel"), and an Excel formula guard that prefixes a single quote to cells starting with `=`, `+`, `-` or `@` when the file is meant for a spreadsheet. Large outputs stream to disk with `showSaveFilePicker` in Chromium browsers and fall back to building a Blob in chunks elsewhere, with a size warning above 500 MB.
- **Memory.** Cell values for the visible window are decoded on demand from the offset index; edits are kept in a sparse overlay map keyed by row and column. The engine must open a 1 GB, 5 million row file on a laptop with 8 GB of RAM in Chrome and stay under 1.5 GB of tab memory; this is a test, not a promise in the copy.
- **Privacy.** Files are never uploaded. Only settings and saved recipes go to `localStorage` (`csvbench:<tool>:settings`, `csvbench:recipes`). File contents are never stored.

### Large CSV Viewer & Editor

Route `/`. Open, browse, search, sort, filter and edit very large CSV files.

- **Default flow:** a drop zone with "Open sample (25,000 orders)" that loads a generated sample of plausible order rows (city, product, quantity, price in PKR, date). Dropping a file starts parsing at once; the grid shows the first rows while the rest stream in.
- **Inputs and controls:**
  - Open a file by drop, picker or paste (paste up to 20 MB of text).
  - Parse settings bar: encoding, delimiter, quote, header row on or off, skip first N lines (for files with a title block), comment prefix to ignore (for example `#`).
  - Grid: virtualized rows and columns, frozen header and optional frozen first column, column resize and reorder, hide and show columns, row numbers from the original file.
  - Go to row (number), find (plain, case-sensitive, whole cell, regex) with next and previous, and a match count computed in the worker.
  - Filter builder: per column conditions (equals, contains, starts with, is empty, greater than, between, in list), combined with all or any. Filters run in the worker and produce a row index list.
  - Sort by one or more columns, text or numeric or date, ascending or descending. Files larger than the memory budget sort by key extraction into a typed array plus row offsets.
  - Edit cells inline (double click or Enter), add and delete rows, add, rename and delete columns, fill down, find and replace across a column or the file.
  - Column profile panel: inferred type (integer, decimal, date, boolean, text), empty count, distinct count (exact up to 100,000, then "over 100,000"), min, max, mean for numbers, top 10 values with counts, and a small histogram.
- **Outputs:** Save as CSV or TSV with the writer options; export the filtered view only; export selected columns; copy selected cells as TSV for pasting into a spreadsheet; export the column profile as CSV.
- **Advanced options:** open two files side by side in tabs; view raw text of a row to see quoting problems; a "Problems" tab listing ragged rows, invalid encoding bytes (replacement characters), and duplicate header names.
- **Validation and edge cases:** an empty file; a file with only a header; a header with duplicate or blank names (renamed `column_7`, `name_2` with a notice); a quoted field that never closes (the parser reports the row where the quote opened); mixed line endings; a 2 GB file on a device without enough memory (stop early with a clear message and the row count reached); a ZIP or XLSX dropped by mistake (detected by magic bytes, with "This is an Excel file; save it as CSV first" and, later, a link to an XLSX reader if one is added).
- **Presets and examples:** the sample orders file, a bank statement export with a title block, a Google Forms survey export with line breaks inside answers, a semicolon CSV from a European Excel.
- **Formula or method:** RFC 4180 for parsing and writing; type inference samples up to 10,000 values per column and requires 95% agreement before calling a column numeric or date.
- **Privacy note:** the file never leaves the device; only parse settings are saved.

**Upgrades for best in class:** a SQL-like query box (`where city = "Lahore" and qty > 3`) compiled to the same filter engine, and keyboard-first editing like a spreadsheet (arrow keys, Tab, Enter, Ctrl+C and Ctrl+V of ranges).

### CSV Cleaner

Route `/csv-cleaner/`. Build a cleaning recipe step by step, preview each step, and apply it to the whole file.

- **Default flow:** after opening a file, the cleaner suggests steps based on what it finds (for example "312 cells have leading or trailing spaces", "1,204 duplicate rows", "Column phone has 4 formats") and lets the user accept each suggestion.
- **Inputs and controls (each a recipe step with its own column scope):**
  - Trim spaces and collapse repeated spaces; remove non-printing characters (zero-width spaces, non-breaking spaces, BOMs in the middle of the file, control characters).
  - Fix mojibake: detect sequences like `Ã©` or `Ø§Ù„` that are UTF-8 read as Windows-1252 and repair them, previewing before and after.
  - Remove empty rows and empty columns.
  - Remove duplicate rows: exact, or by chosen key columns; keep first or last; case-insensitive and trimmed comparison options; output the removed rows as a separate file.
  - Standardise empty values: treat `NA`, `N/A`, `null`, `NULL`, `-`, `none` and custom tokens as empty.
  - Change case: lower, UPPER, Title Case, Sentence case, with exceptions list.
  - Numbers: strip currency symbols and codes (Rs, PKR, AED, $), thousands separators, and parentheses for negatives; choose the decimal separator of the source (dot or comma).
  - Phone numbers: normalise Pakistani numbers such as `0300-1234567`, `03001234567` and `+92 300 1234567` to E.164 `+923001234567`, with a default country setting for others; invalid lengths are flagged, not changed.
  - Text patterns: keep leading zeros by treating chosen columns as text; pad to a length (for example account numbers to 16 digits).
  - Headers: rename to `snake_case`, `camelCase` or Title Case; remove special characters; make unique.
  - Split a column by a delimiter into several columns; merge columns with a separator.
  - Replace values with a mapping table (for example `Lhr`, `LHR`, `lahore` to `Lahore`), with a "suggest similar values" helper that groups near-duplicates by edit distance.
- **Outputs:** cleaned file with writer options; a change report (CSV) listing step, column, rows affected; the recipe as a JSON file to reuse on next month's export.
- **Advanced options:** save recipes in `localStorage` with names; run a recipe on several files in one go (each file processed in turn in the worker, output as a ZIP).
- **Validation and edge cases:** a step that would change more than 50% of a column asks for confirmation; number cleaning that meets `1.234,56` in a dot-decimal setting flags the column; deduplication on a key column with empty keys (empty keys are not treated as duplicates by default); mapping table loops.
- **Presets and examples:** clean a WhatsApp-collected customer list for a Karachi bakery, tidy a marketplace order export before importing into accounting software, fix a survey export with mixed-case city names.
- **Formula or method:** each step is a pure function from row to row (or a two-pass function for deduplication, using a hash set of normalised keys); steps run in order; the preview runs on the first 1,000 rows and the full run streams through the worker.
- **Privacy note:** the file stays on the device; recipes contain no data, only settings.

**Upgrades for best in class:** a before and after diff view per step with highlighted cells, and a "recipe from examples" helper where the user fixes three cells by hand and the tool proposes the step.

### Splitter

Route `/splitter/`. Split one large CSV into smaller files.

- **Default flow:** split by row count into files of 100,000 rows each, header repeated in each file, downloaded as a ZIP.
- **Inputs and controls:**
  - Mode: rows per file (default 100,000), number of equal files (2 to 500), size per file in MB (1 to 2,000), or by column value (one file per distinct value of a chosen column).
  - Presets: "Fit in Excel" (1,048,575 data rows plus header), "Email attachment" (about 20 MB), "Google Sheets import" (a size guideline the page links to from Google's documentation, checked before launch).
  - Header: repeat in every file (default), only in the first, or none.
  - File naming pattern with tokens `{name}`, `{n}`, `{n:03}`, `{value}` (for column splits), with unsafe characters in values replaced.
  - Output: one ZIP (default), or separate downloads; output encoding and delimiter as in the writer.
- **Outputs:** ZIP built with streaming `fflate` (not the in-memory `zipSync` used in `shared/core/zip.ts`, which suits small files), plus a manifest CSV listing each output file, row count and byte size.
- **Advanced options:** keep rows with quoted line breaks intact (always on; shown as a note); split by value with a cap on the number of files (default 200) and an "others" file for the rest; take a random sample of N rows or N percent instead of splitting.
- **Validation and edge cases:** a split column with 50,000 distinct values (refuses above the cap with the count); values that differ only by case or trailing space (option to merge them); size-based split must never cut a row; an output ZIP over 4 GB (switches to ZIP64 or separate downloads).
- **Presets and examples:** a 2.4 million row transactions export split for Excel, a national contact list split per city (Lahore, Karachi, Islamabad, Faisalabad), a 300 MB log split into 50 MB parts to email.
- **Formula or method:** row counts come from the streaming parser; size-based splits track bytes written per part and cut at the next row boundary after the limit is reached.
- **Privacy note:** stays on the device.

**Upgrades for best in class:** split by date column into one file per month, and a "split and clean" mode that runs a saved cleaner recipe on each part.

### Merge & Join

Route `/merge-and-join/`. Stack files together or join them on a key.

- **Default flow:** two sample files (orders and customers) joined on `customer_id` with a left join, with a match report.
- **Inputs and controls:**
  - Mode: append (stack rows from 2 to 50 files) or join (two files, left and right).
  - Append: align columns by name (default) or by position; union of all columns or only the common ones; add a `source_file` column.
  - Join: type inner, left, right, full outer, left anti (rows with no match), right anti; key columns (one or more pairs, names may differ); key normalisation (trim, case-insensitive, strip leading zeros, treat numbers as text).
  - Duplicate keys on the right side: keep all matches (warn about row growth), keep first, keep last, or aggregate (count, sum, first value).
  - Output columns: pick and order columns from both sides; suffixes for name clashes (default `_left`, `_right`).
- **Outputs:** merged CSV; a match report: rows matched, left only, right only, duplicate keys with examples, and the expected output row count before running.
- **Advanced options:** fuzzy key match by edit distance for names (off by default, with a strong warning and a review table); lookup mode (VLOOKUP style: add one column from the right file).
- **Validation and edge cases:** join keys with different types (`00123` versus `123`); a many-to-many join that would produce more than 10 times the larger file (ask before running); files with different encodings or delimiters (each parsed with its own settings); right file larger than memory (the smaller file is always the hash side; if both are too large, a clear message suggests splitting by key first).
- **Presets and examples:** marketplace orders joined with courier tracking numbers, monthly sales files from 12 branches appended into one, payroll export joined with a bank account list to find employees with no account.
- **Formula or method:** hash join with the smaller file as the build side; append is a streaming concatenation with a column map. Tests cover every join type with a 6-row fixture including duplicate and missing keys.
- **Privacy note:** stays on the device.

**Upgrades for best in class:** a Venn-style summary of key overlap drawn in SVG, and a saved "join plan" like the cleaner recipes.

### Date Normalizer

Route `/date-normalizer/`. Detect and convert messy dates in one or more columns.

- **Default flow:** pick a column; the tool reports the formats it found (for example "72% DD/MM/YYYY, 20% YYYY-MM-DD, 8% Excel serial numbers") and converts all to ISO 8601 `YYYY-MM-DD`.
- **Inputs and controls:**
  - Columns to convert (one or many).
  - Source format: auto-detect per value, or a fixed pattern (`DD/MM/YYYY`, `MM/DD/YYYY`, `D-MMM-YY`, `YYYYMMDD` and custom tokens).
  - Day-first or month-first for ambiguous values like `03/04/2026`, decided by the column: if any value has a first part over 12 the column is day-first; otherwise the user must choose, with day-first default for the `ur`, `hi`, `ar` and most European locales and month-first for `en-US` style data.
  - Two-digit year pivot (default 50: `49` becomes 2049, `50` becomes 1950).
  - Excel serial numbers: 1900 date system (with Excel's 29 February 1900 quirk) or 1904 system.
  - Unix timestamps in seconds or milliseconds.
  - Month names in English and the page locale, including short forms.
  - Times and time zones: keep time, drop time, or convert; values with an offset are converted to a chosen zone using `Intl` time zone data; values without an offset are treated as local wall time and never shifted silently.
  - Output pattern: ISO date, ISO date-time, `DD/MM/YYYY`, `MM/DD/YYYY`, `DD-MMM-YYYY`, or custom; output into the same column or a new one.
- **Outputs:** converted file; a report of values that could not be parsed, with row numbers; a per-format count.
- **Advanced options:** Hijri dates written as text (for example `15/09/1447`) converted to Gregorian using the Umm al-Qura calendar table, added only after the conversion table is verified against the official source; fiscal year and quarter columns derived from the date (Pakistan's fiscal year runs 1 July to 30 June; the start month is a setting).
- **Validation and edge cases:** 31 April and 29 February in non-leap years (invalid, listed); dates far in the past or future (flag outside 1900 to 2100 unless allowed); a mix of day-first and month-first in one column (flagged for review, never guessed); empty cells left empty; Excel serial 60 (the non-existent 29 February 1900) explained.
- **Presets and examples:** a bank statement from a Pakistani bank with `03-Apr-26`, a Shopify export with ISO timestamps and offsets, an Excel file saved as CSV with serial numbers, an attendance export with Unix milliseconds.
- **Formula or method:** parsing per token pattern; Excel serial conversion is days since 30 December 1899 (1900 system, accounting for the leap year bug for serials under 61) or since 1 January 1904; Unix time from 1 January 1970 UTC. Tests cover each.
- **Privacy note:** stays on the device.

**Upgrades for best in class:** a column-level "explain" view that shows three sample values and how each was read, so users trust the result.

### Regex Column Extractor

Route `/regex-column-extractor/`. Pull structured fields out of a text column with a regular expression.

- **Default flow:** a sample column of order notes, the preset "Pakistani mobile number" applied, a new column `phone` filled with the first match per row.
- **Inputs and controls:**
  - Source column; regex in JavaScript syntax with flags (i, m, s, u, v); named groups become output columns (`(?<city>...)`).
  - Presets: email address, URL and its domain, Pakistani mobile number, CNIC, amount with currency, percentage, hashtag, order ID pattern built by example, postcode or ZIP (by country).
  - Match mode: first match, all matches joined with a separator, or all matches as separate rows.
  - Output: new columns (default) or replace the source; empty or a custom value when there is no match.
  - Live test panel: the first 200 rows with matches highlighted, match count, rows with no match, and a group table.
- **Outputs:** CSV with the new columns; a list of rows with no match.
- **Advanced options:** replace mode (regex find and replace with `$1` and `$<name>` references); split mode (split a column by a regex); a cheat sheet of common tokens.
- **Validation and edge cases:** an invalid regex (message with the position); catastrophic backtracking (each regex runs in a worker with a time budget per row and a total budget, stopping with "This pattern is too slow on row 1,482" rather than freezing the tab); zero-length matches in all-matches mode; Unicode text such as Urdu needs the `u` or `v` flag (suggested automatically when the column contains non-Latin text).
- **Presets and examples:** extract phone numbers from free-text delivery addresses, pull amounts from bank narration text, split "Lahore - Gulberg" style area fields into city and area, extract order numbers from email subjects.
- **Formula or method:** the browser's `RegExp`; presets are written and tested with positive and negative examples, including CNIC `35202-1234567-1` and mobile numbers with and without `+92`.
- **Privacy note:** stays on the device.

**Upgrades for best in class:** build a regex from examples (the user highlights the part they want in three rows and the tool proposes a pattern), and share a pattern link without any data.

### Build order

1. Shared CSV engine and worker protocol with fixture tests.
2. Large CSV Viewer & Editor (`/`): highest demand ("open large csv file", "csv viewer online").
3. Splitter: high demand, low effort once the engine streams.
4. CSV Cleaner: medium effort, strong repeat use through recipes.
5. Merge & Join: medium effort, clear demand from Excel users.
6. Date Normalizer.
7. Regex Column Extractor.

## 4. UI and UX

**Home page.** The home page is the viewer itself: H1, a one-line intro, the drop zone and the sample button above the fold. Below it, the other five tools as dashboard tiles with a short "what it does" line and a tiny SVG diagram of the operation (one file into many for the splitter, two into one for the join). Then a section on how files stay on the device (with a "check the Network tab" tip), the latest posts and the FAQ. Six tools need no named groups; they are ordered by the build order.

**Tool page anatomy (dashboard).** Desktop at 1280 px:

- Top: a stats strip of KPI tiles (file name, size, rows, columns, encoding, delimiter, parse time). Tiles update live while parsing.
- Left rail (280 px): settings for the current tool in collapsible panels (Parse, Steps or Options, Output).
- Main area: the grid or preview, with tabs (Data, Profile, Problems, Report).
- Right of the stats strip: the primary action (Save CSV, Run recipe, Split, Join) and Cancel during work.
- Below the tool: explainer, How to use, FAQ, related tools; the sponsor list sits at the bottom of the left rail as a compact card.

**States.**

- Empty: a drop zone with accepted types, the privacy line and "Open sample". Each tool has its own sample data, generated in code.
- Loading: progress bar with bytes, rows, rows per second and an estimate of time left; Cancel stops the worker within 200 ms; the grid becomes usable as soon as the first 1,000 rows are parsed.
- Errors written for humans: "Row 48,213 has a quote that never closes. It opened in column notes. Open that row to see it." with a button to jump there.
- Success: "Saved 1,204,388 rows, 312 MB. Next: split it for Excel or clean it." with links that keep the file open in the next tool (the file handle is passed through an in-memory store, never re-uploaded).

**Mobile at 360 px.** Viewing and simple tools work on phones: the stats strip becomes a horizontal scroll of chips, the left rail becomes a bottom sheet, the grid keeps a frozen first column and scrolls horizontally. Very large files show a memory note on phones.

**Accessibility (WCAG 2.2 AA).** The grid follows the ARIA grid pattern (`role="grid"`, `aria-rowcount` with the total row count, `aria-rowindex` on rendered rows), arrow keys move the active cell, Enter edits, Escape cancels, Home and End jump in a row, Ctrl+Home to the first cell. Progress announces at 25% steps in a polite live region. Every icon button has a text label or `aria-label`. Focus is visible as a 2 px ink outline plus the green corner mark.

**Autosave and reset.** Settings and recipes autosave in `localStorage`; file contents never do. A "Reset tool settings" button per tool and "Delete saved recipes" on the privacy page.

**Undo.** Viewer edits and cleaner steps keep an undo history (Ctrl+Z and Ctrl+Y, plus an Undo button showing the last action, for example "Undo: delete 3 rows"). Because edits are an overlay, undo is cheap even on huge files.

**Share links.** Settings and recipes can be shared as a URL hash (for example a cleaner recipe or a regex), never data.

**Print styles.** Reports (column profile, match report, unparsed dates) print as clean tables; the grid itself is not printed.

**Performance budget.** Under 150 KB gzip JS per tool route (the worker and parser load when a file is opened), LCP under 2.5 s on 4G, CLS under 0.1 (grid area reserves its height), INP under 200 ms (scrolling and typing never wait on the worker; filters and sorts run off the main thread).

## 5. Visual identity

**Theme name: Green Ledger Grid.** From the registry tone "Spreadsheet green with chalk grey": a clean spreadsheet with green gridlines on chalk-grey paper, the feel of a well-kept ledger rather than a flashy dashboard. Quiet surfaces, sharp numbers, green only where something is selected or done.

**Fonts.** Exactly two families.

- **Archivo** (headings): H1 to H3, KPI tile numbers, tool names. Weights 600 and 800. The wide axis is not used.
- **Roboto Mono** (body): all interface text, the grid, settings and prose. Weights 400 and 500. Prose is limited to 72 characters per line at 15 px with 1.6 line height so long explainers stay readable in a monospace face.

```ts
// app/layout.tsx
import { Archivo, Roboto_Mono } from "next/font/google";

const heading = Archivo({ subsets: ["latin", "latin-ext"], weight: ["600", "800"], variable: "--font-display", display: "swap", preload: true });
const body = Roboto_Mono({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500"], variable: "--font-body", display: "swap", preload: false });
```

Archivo has no Cyrillic, so in `ru` headings fall back to Roboto Mono 500.

**Colour tokens.**

| Token | Light | Dark | Use |
|---|---|---|---|
| `--tk-brand` | #16A34A | #16A34A | Spreadsheet green: primary buttons, selection, progress, chart bars |
| `--tk-brand-ink` | #03200F | #03200F | Text on green fills |
| `--tk-accent-2` | #4F5663 | #B4BBC4 | Chalk graphite: secondary text emphasis, column headers, links |
| `--tk-bg` | #F4F5F2 | #111412 | Page (chalk grey; dark slate) |
| `--tk-surface` | #FFFFFF | #1A1F1C | Grid, tiles, panels |
| `--tk-ink` | #16201A | #E8EDE9 | Body text and cell text |
| `--tk-muted` | #59625C | #9CA8A0 | Row numbers, hints |
| `--tk-border` | #D9DDD6 | #2C332E | Gridlines, panel lines |
| `--tk-success` | #15803D | #6EE7A0 | Completed jobs |
| `--tk-warning` | #8A5A00 | #E3B341 | Suspicious values, ragged rows |
| `--tk-danger` | #B42318 | #F49A92 | Errors |

Measured with `node scripts/contrast.mjs`:

| Pair | Light | Dark |
|---|---|---|
| ink on bg | 15.28:1 | 15.65:1 |
| muted on bg | 5.77:1 | 7.52:1 |
| accent-2 on bg | 6.75:1 | 9.58:1 |
| accent-2 on surface | 7.38:1 | 8.63:1 |
| brand-ink on brand | 5.23:1 | 5.23:1 |
| success on bg | 4.58:1 | 12.01:1 |
| warning, danger on surface | 5.93, 6.57:1 | 8.59, 7.87:1 |

White text on #16A34A measures only 3.30:1, so buttons use the dark green ink #03200F. The brand green on the light background is 3.01:1: it is used for fills, gridline highlights, focus corners and chart bars, never for body text. In dark mode the same green reaches 5.63:1 on the background and may be used for short labels.

**Layout: dashboard.**

- Header: 52 px, chalk background with a 1 px border. Logo and "CSV Toolkit" in Archivo 800 on the left; the six tools as a compact tab row in the centre on desktop (a menu button on mobile); the language switcher as a two-letter code button opening native names, then the theme toggle, on the right.
- Home: viewer first, then tool tiles in a 3 x 2 grid, then text sections.
- Tool page grid: stats strip across the top (tiles of equal height, 8 px gaps), left rail of fixed width, main panel fluid; a 12-column grid underneath for the content sections.
- Panels and tiles: 4 px radius, 1 px `--tk-border`, flat (no shadows), panel headers in Roboto Mono 500 uppercase at 12 px with letter spacing.
- Icons: 1.5 px square-cap stroke icons on a 20 px grid, matching the grid lines; no filled icons.
- **Signature detail: the bent-comma corner.** The active cell, the active tile and the focused panel carry a small green mark in their top-left corner, a comma whose tail bends along the cell edge, taken from the logo. In the grid it replaces the usual thick selection border, so selection reads as a notch, not a box. No other project uses a corner mark.
- Motion: KPI numbers count up over 300 ms when a parse finishes; the progress bar moves linearly; tab switches fade in 120 ms. With `prefers-reduced-motion: reduce`, numbers appear at their final value and nothing animates.

**How this differs from its sisters.** JSON & Data Converter (jsonbench) is a lime-on-near-black console set in Martian Mono; Developer Code Converters (codeconvert) is deep cyan in a split layout with a live seam; Developer and Text Utilities (devutils) is slate with an electric yellow cursor in a sidebar layout; SEO Toolkit (seokit) is search magenta in a reference layout. CSV Toolkit is the only light, chalk-and-green, data-dense dashboard in the category, with KPI tiles on top and a spreadsheet grid as its main surface.

**Logo prompt.**

> A flat vector logo mark: a single large comma whose tail bends at a right angle and continues as the top-left corner of a table cell, with two faint gridlines completing a 2 x 2 grid behind it. Comma and corner in spreadsheet green #16A34A, gridlines in chalk graphite #4F5663 at 40% opacity, on a transparent background. Geometric, built on a square grid, 2.5 px stroke at 64 px, square caps, no gradients, no shadows, no text. Readable at 16 px, where the comma and its bent corner are the only details.

Negative prompt: text, letters, numbers, spreadsheet icon clichés like a green X, 3D, gradient, glossy, shadow, multiple commas, quotation marks, busy grid.

Variants:

- Favicon: the bent comma alone on a chalk #F4F5F2 rounded square, 16, 32 and 48 px.
- Horizontal lockup: mark, then "CSV Toolkit" in Archivo 800 in #16201A.
- Dark mode: comma #16A34A, gridlines #B4BBC4 at 40%, on #111412.

Deliverables in `public/brand/`: `logo.svg`, `logo-dark.svg`, `lockup.svg`, `favicon.ico`, `apple-touch-icon.png` (180 x 180), `og-default.png` (1200 x 630: the lockup over a soft grid with one green corner mark).

## 6. Languages

English lives at the root. Ten more locales use prefixes: `es` Spanish, `pt` Portuguese, `fr` French, `de` German, `ru` Russian, `ar` Arabic, `ur` Urdu, `hi` Hindi, `id` Indonesian, `zh` Chinese (Simplified).

**Interface locale versus data locale.** The interface language comes from the URL. How numbers and dates inside the file are read is a separate "Data format" setting with sensible defaults per locale, because a German user may open an American export. Defaults: `de`, `fr`, `es`, `pt`, `ru` and `id` expect semicolon delimiters and decimal commas; `en`, `zh`, `hi`, `ur` and `ar` expect commas and decimal dots.

**Routing.** `app/[locale]/...` with `generateStaticParams`, English slugs everywhere (`/de/csv-cleaner/`), no automatic redirects, a dismissible language suggestion banner.

**Messages.** Typed JSON message files per locale using `MessageDict` from `shared/core/i18n.ts`; missing keys fall back to English and fail CI. Worker messages (progress, errors) use message keys with parameters, never English strings built in the worker.

**Formatting.** `Intl.NumberFormat` for all counts, sizes and statistics; `Intl.DateTimeFormat` for display; file sizes as "312 MB" with locale digits.

- `ar`: interface digits Arabic-Indic or Latin as a user setting; grid cells always show data as it is in the file.
- `ur`: lakh and crore grouping available for counts (12,04,388 rows) as an option; off by default because data users expect international grouping.
- `hi`: lakh grouping (`en-IN` style) as an option, same default.

**RTL for `ar` and `ur`.** `dir="rtl"` for the page chrome and logical CSS properties; the left rail moves to the right; icons with direction are mirrored. The data grid keeps the file's own direction per cell (`dir="auto"`), column order stays as in the file, and number inputs and regex fields stay LTR.

**Fonts per script.**

- Arabic: Noto Naskh Arabic for interface text.
- Urdu: Noto Nastaliq Urdu with taller line height in panels; the grid keeps Roboto Mono and falls back to the system font for Urdu cell text, since Nastaliq row heights would break the fixed-height virtual grid.
- Hindi: Noto Sans Devanagari.
- Chinese: system font stack.
- Russian: Roboto Mono has Cyrillic; headings fall back to Roboto Mono 500 because Archivo lacks it.

**Localised content beyond words.**

| Tool | What changes per locale |
|---|---|
| Viewer | Default delimiter and decimal separator guesses, Windows code page suggestions (1256 for `ar` and `ur`, 1251 for `ru`, GB18030 for `zh`) |
| Cleaner | Number cleaning (decimal comma), phone normalisation default country, null tokens in the local language |
| Date Normalizer | Month names and abbreviations, day-first defaults, fiscal year start (July in Pakistan, April in India, January elsewhere) |
| Regex Extractor | Presets for local phone numbers, ID formats and postcodes |
| Splitter, Merge & Join | Only words |

**Rollout order.**

| Order | Locale | Reason |
|---|---|---|
| 1 | `de` | Semicolon CSV and decimal comma pain is common; strong desktop data audience |
| 2 | `es` | Large audience, same separator issues |
| 3 | `pt` | Brazil exports semicolon CSVs from many systems |
| 4 | `fr` | Same separator issues, large audience |
| 5 | `id` | Growing analyst and seller audience |
| 6 | `ru` | Windows-1251 encoding problems are a real search topic |
| 7 | `hi` | Large spreadsheet user base, Excel row-limit searches |
| 8 | `ur` | Pakistani sellers and accountants; most use English data tools, so later |
| 9 | `ar` | Windows-1256 exports in the Gulf |
| 10 | `zh` | Lowest fit for the current audience |

**SEO per locale.** Native titles, descriptions, H1, intro and FAQ (for example German pages target "CSV Datei zu groß für Excel" phrasing as Germans search it), hreflang for all 11 plus `x-default`, and a sitemap per locale.

## 7. Technical SEO

- **Rendering:** static export; H1, intro, How to use, FAQ, explainer and JSON-LD rendered at build time; the tool is a client island. Each explainer includes a static, accurate screenshot of the tool with a real sample file.
- **URLs:** trailing slashes, lowercase, English slugs in every locale, one self-referencing canonical per page. The domain differs from the folder name; canonical and sitemap URLs always use https://csvbench.netlify.app.
- **Robots and sitemap:** `robots.txt` allows all and lists the sitemap; `sitemap.xml` with hreflang alternates for ready tools only; coming-soon tools `noindex` and outside the sitemap.
- **Metadata:** Open Graph and Twitter large cards; a generated OG image per tool with the tool name in Archivo, a fragment of grid with the green corner, and the operation diagram.
- **JSON-LD:** `WebSite` and `Organization` on home; `WebApplication` per tool (`applicationCategory: "DeveloperApplication"`, `operatingSystem: "Any"`, free `offers`, `featureList` from the feature bullets, `inLanguage`); `BreadcrumbList`; `FAQPage` only with a visible FAQ; `HowTo` where steps are shown.
- **Error pages:** custom 404 with search across tools and common tasks ("split csv", "remove duplicates", "open large csv").
- **Performance:** `display: "swap"`, only Archivo preloaded; screenshots in AVIF and WebP with width and height; the parser worker, fflate streaming and the profile charts load on demand.
- **Headers:** `netlify.toml` with immutable caching for `/_next/static/*`, revalidated HTML, and a CSP for a static site with GA4 and workers (`default-src 'self'`; `script-src 'self' https://www.googletagmanager.com`; `worker-src 'self' blob:`; `connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com`; `img-src 'self' data: blob:`; `frame-ancestors 'none'`), plus `Referrer-Policy`, `X-Content-Type-Options: nosniff` and a `Permissions-Policy` that turns off camera, microphone and geolocation.
- **Internal links:** related tools on every page; sister links from the catalog, mainly JSON & Data Converter for CSV to JSON and table conversion, Developer and Text Utilities for text cleanup, and Developer Code Converters.
- **Monitoring:** Search Console and Bing verification files, Lighthouse CI at 95 or more in all categories, a link checker in CI, and a scripted performance test that opens a 1 GB fixture in headless Chrome and records time to first rows and peak memory.

## 8. On-page SEO

Lengths count characters including spaces.

### Large CSV Viewer & Editor (`/`)

- Intent: open a CSV that is too large for Excel or a text editor, and edit it.
- Keywords: large csv viewer, open large csv file, csv file too big for excel, csv editor online, view csv online.
- Title (50): Large CSV Viewer and Editor, Opens Files Over 1 GB
- Description (154): Open, search, filter, sort and edit CSV files with millions of rows in your browser. No upload and no row limit beyond your memory. Save a clean CSV back.
- H1: Large CSV Viewer and Editor
- Intro: Drop a CSV of any size and start scrolling in seconds while the rest loads in the background. Search, filter, sort and edit it, then save a clean file, with nothing uploaded.
- How to use: 1. Drop the file or open the sample. 2. Check encoding and delimiter. 3. Filter, sort or edit. 4. Save as CSV.
- FAQ: Why does Excel not open my whole CSV? How large a file can I open? Is my file uploaded? Why do I see strange characters like Ã©? How do I open a semicolon CSV? Can I export only filtered rows?
- Related: Splitter, CSV Cleaner, Merge & Join.

### CSV Cleaner (`/csv-cleaner/`)

- Intent: clean messy CSV data without code.
- Keywords: csv cleaner, remove duplicates from csv, trim spaces csv, clean csv data online, fix csv encoding.
- Title (50): CSV Cleaner: Remove Duplicates, Trim, Fix Encoding
- Description (153): Clean a CSV step by step: trim spaces, remove duplicates, fix broken characters, tidy phone numbers and numbers. Save the recipe for next month's export.
- H1: CSV Cleaner
- Intro: The cleaner scans your file and suggests fixes, and you choose which to apply. Every step shows a preview first, and the steps you choose can be saved as a recipe to use again.
- How to use: 1. Open the file. 2. Accept suggested steps or add your own. 3. Preview each step. 4. Run and save.
- FAQ: How do I remove duplicate rows from a CSV? How do I fix characters like Ã©? Can I keep leading zeros? How do I normalise phone numbers? Can I reuse the same cleaning steps?
- Related: Large CSV Viewer, Date Normalizer, Regex Column Extractor.

### Merge & Join (`/merge-and-join/`)

- Intent: combine CSV files or join them on a key.
- Keywords: merge csv files, join two csv files, combine csv files online, csv vlookup, append csv files.
- Title (50): Merge and Join CSV Files Online, Left, Inner, Full
- Description (151): Stack many CSV files into one or join two files on a key column with inner, left, right or full joins. See the match report before you run it. Private.
- H1: Merge and Join CSV Files
- Intro: Append files with matching columns, or join two files on one or more keys like a database. A match report shows what will happen before any rows are written.
- How to use: 1. Choose append or join. 2. Add the files. 3. Pick keys and join type. 4. Check the report and save.
- FAQ: How do I combine several CSV files into one? What is the difference between a left and inner join? Why did my join produce more rows? How do I match 00123 and 123? Can I do a VLOOKUP on CSV files?
- Related: CSV Cleaner, Splitter, Large CSV Viewer.

### Splitter (`/splitter/`)

- Intent: split a large CSV into smaller files.
- Keywords: split csv file, csv splitter, split large csv for excel, split csv by column value, csv split online.
- Title (48): CSV Splitter: Split Large Files by Rows or Value
- Description (155): Split a big CSV into smaller files by row count, size, number of parts or the value of a column. Headers repeat in each part. Download all as one ZIP file.
- H1: CSV Splitter
- Intro: Cut a large CSV into parts that Excel, email or an import tool can handle. Split by rows, file size or a column such as city, and get every part in one ZIP.
- How to use: 1. Open the file. 2. Choose how to split. 3. Set naming and header options. 4. Download the ZIP.
- FAQ: How do I split a CSV for Excel? Can I split by a column value? Are headers kept in every file? Will a split ever cut a row in half? How many files can I create?
- Related: Large CSV Viewer, Merge & Join, CSV Cleaner.

### Date Normalizer (`/date-normalizer/`)

- Intent: fix mixed date formats in a CSV.
- Keywords: convert date format in csv, normalize dates csv, excel serial date to date, dd/mm/yyyy to yyyy-mm-dd, fix dates in csv.
- Title (52): Date Normalizer: Fix Mixed Date Formats in CSV Files
- Description (151): Convert messy dates in a CSV to one format. Detects DD/MM and MM/DD, Excel serial numbers and Unix timestamps, and lists every value it could not read.
- H1: CSV Date Normalizer
- Intro: Pick a date column and see which formats it contains, then convert them all to ISO or your own pattern. Ambiguous values are flagged for you to decide, never guessed.
- How to use: 1. Open the file. 2. Pick date columns. 3. Check detected formats and day or month order. 4. Convert and save.
- FAQ: How do I convert DD/MM/YYYY to YYYY-MM-DD? How are 03/04 dates handled? What is an Excel serial date? How do I convert Unix timestamps? What happens to invalid dates?
- Related: CSV Cleaner, Regex Column Extractor, Large CSV Viewer.

### Regex Column Extractor (`/regex-column-extractor/`)

- Intent: extract parts of a text column into new columns.
- Keywords: extract text from csv column, regex csv, extract email from csv, extract phone numbers from text, regex column split.
- Title (50): Regex Column Extractor for CSV, Live Match Preview
- Description (158): Extract emails, phone numbers, amounts or any pattern from a CSV column into new columns using a regex with named groups. Live preview and slow-pattern guard.
- H1: Regex Column Extractor
- Intro: Choose a column and a pattern, see the matches highlighted on the first rows, and add the results as new columns. Presets cover emails, phone numbers and amounts.
- How to use: 1. Open the file. 2. Pick the source column. 3. Choose a preset or write a regex. 4. Check matches and save.
- FAQ: How do I extract emails from a CSV column? What are named groups? Why is my regex slow? Can I get all matches, not just the first? Does it work with Urdu or Arabic text?
- Related: CSV Cleaner, Date Normalizer, Splitter.

### Site pages

| Page | Title | Description |
|---|---|---|
| Home | CSV Toolkit: View, Clean, Split and Join Large CSVs (51) | Free browser tools for big CSV files: open files over 1 GB, clean data, split for Excel, join files and fix dates. Nothing is uploaded from your device. (152) |
| About | About CSV Toolkit (17) | Who builds CSV Toolkit, how it reads large CSV files inside your browser with Web Workers, and why your files are never uploaded to any server at all. (150) |
| Contact | Contact CSV Toolkit (19) | Email the maker of CSV Toolkit to report a file that will not parse, suggest a cleaning step or ask a question. No forms and no tickets, just email. (148) |
| Privacy | Privacy Policy, CSV Toolkit (27) | How CSV Toolkit treats your data: files are read on your device and never uploaded, settings stay in your browser, analytics run only with consent. (147) |
| Cookies | Cookie Policy, CSV Toolkit (26) | The cookies and local storage CSV Toolkit uses, what each is for, how long it lasts, and how to change consent or delete saved recipes and settings. (148) |
| Sponsors | Sponsors of CSV Toolkit (23) | The sponsors who keep CSV Toolkit free with no file size limits, and how your company can appear in the sponsor list shown next to every tool. (142) |

### Blog post outlines

1. **Slug:** `/blog/csv-too-large-for-excel/`
   - Angle: what to do when Excel says the file is not fully loaded, with three practical routes: view it, split it, or filter it down first.
   - Sections: Excel's row limit and where it comes from; signs your file was cut; opening it in the viewer; splitting for Excel; filtering before export; common mistakes (saving the truncated file, losing leading zeros on reopen).
   - Links to: Large CSV Viewer, Splitter, CSV Cleaner, and the sister site JSON & Data Converter.
   - Verify first: Excel's current row and column limits from Microsoft's specifications page, and measured open times for a real 1 GB fixture on a named test machine.
2. **Slug:** `/blog/fix-mixed-date-formats-csv/`
   - Angle: why 03/04/2026 breaks reports and how to clean dates from banks, marketplaces and Excel exports.
   - Sections: day-first versus month-first; Excel serial dates and the 1900 quirk; Unix timestamps; time zones; a worked example with a Pakistani bank export; checklist before importing.
   - Links to: Date Normalizer, CSV Cleaner, Regex Column Extractor, and the sister site Developer and Text Utilities.
   - Verify first: Excel's date systems documentation from Microsoft, and the actual date formats in two real exports (anonymised) used as examples.

## 9. Quality bar: not vibe coded

**Writing.**

- No em dashes or en dashes in any text, including worker messages and every locale.
- None of the banned phrases from `docs/PROJECT_RULES.md` ("unlock", "seamless", "elevate", "delve", "robust", "in today's fast-paced world" and the rest).
- No invented numbers: no "10x faster than Excel", no "trusted by thousands". Speed claims on the page come only from the measured benchmark, with the machine and file named.
- Concrete examples: an orders export from a Lahore shop, Karachi courier tracking numbers, phone numbers like `0300-1234567`, a semicolon file from a German accountant.

**Design.**

- No gradient hero, no emoji, no lorem ipsum; sample files contain realistic rows generated in code.
- No default data-grid look: the grid is custom-drawn with the green corner selection and quiet gridlines.
- 4 px spacing scale (4, 8, 12, 16, 24, 32); grid rows 28 px, compact mode 24 px.
- Real empty states with a sample file in every tool.

**Code.**

- TypeScript strict; worker messages typed as a discriminated union.
- Pure functions in `lib/csv/`: `sniffEncoding`, `detectDelimiter`, `parseChunk`, `writeRow`, `inferType`, `normalisePhone`, `fixMojibake`, `parseDate`, `excelSerialToDate`, `hashJoin`, `splitPlan`. Tests use fixtures: a quoted field with a line break and an escaped quote; a UTF-16 LE file with a BOM; `Ã©` repaired to `é`; `0300-1234567` to `+923001234567`; `03/04/2026` read as 3 April in a day-first column; Excel serial 45000 is 15 March 2023 (1900 system); serial 60 flagged; a left join of 6 orders and 4 customers, where one customer key appears twice and is used by one order, produces 7 rows.
- A 1 GB synthetic fixture generated in CI (not committed) for the memory test.
- No dead code or commented-out blocks; the bundle check passes.

**Accuracy.**

- Every conversion has a test with its source noted in a comment (RFC 4180, Microsoft's Excel date system documentation, E.164).
- Limits that change (Excel and Google Sheets import limits) live in one dated file, `lib/csv/data/limits.ts`, with "last checked" shown where they are quoted.

## 10. Definition of done

- [ ] Shared CSV engine in `lib/csv/` with fixture tests and a typed worker protocol
- [ ] All 6 tools built, with samples, progress, Cancel, validation and export, and `ready: true` in `site.config.ts`
- [ ] 1 GB file opens in Chrome within the memory budget; result recorded in the README
- [ ] Interface in all 11 locales with key-parity CI; data format defaults per locale; RTL chrome checked with LTR grid behaviour
- [ ] hreflang on every page, locale sitemaps, `x-default`
- [ ] Section 8 titles and descriptions in place within length limits
- [ ] JSON-LD validated (`WebSite`, `Organization`, `WebApplication`, `BreadcrumbList`, `FAQPage`, `HowTo`)
- [ ] OG image per tool
- [ ] Archivo and Roboto Mono via `next/font/google`, tokens applied, green never used as body text on light backgrounds, bent-comma corner in place with reduced motion respected
- [ ] Logo files in `public/brand/` (svg, dark svg, lockup, favicon.ico, apple-touch-icon 180, og 1200 x 630)
- [ ] ARIA grid keyboard support verified with NVDA and VoiceOver; axe shows no serious issues
- [ ] Unit tests pass; bundle check passes (under 150 KB gzip JS per route)
- [ ] Lighthouse 95 or more in every category on home and two tool pages
- [ ] Legal pages, owner details from `shared/core/owner.ts`, sponsor list on every tool page, consent banner and GA4 as in `docs/PROJECT_RULES.md`
- [ ] Two blog posts published with facts verified
- [ ] Deployed to https://csvbench.netlify.app with Search Console and Bing verified
