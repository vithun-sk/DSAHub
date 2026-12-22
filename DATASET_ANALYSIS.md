# Dataset Analysis — Verified Source & Validation Report

## Source Archives (Preserved Unmodified)

1. **`archives/leetcode-company-wise-problems-main.zip`** — Source of truth. Raw company-wise CSV repository (snapshot dated **June 1, 2025**).
2. **`archives/files(1).zip`** — Validation & analysis package containing:
   - `all_unique_leetcode_questions.csv`
   - `company_question_statistics.csv`
   - `duplicate_questions.csv`
   - `repository_analysis_report.xlsx`
   - `repository_folder_structure.txt`

## Verified Preprocessing Results (`scripts/process-dataset.mjs`)

| Metric | Raw Repository Processed | Analysis Package (`files(1).zip`) | Match |
|---|---:|---:|---|
| Total company folders | 470 | 470 | Exact |
| Active companies (≥1 question) | 423 | 423 | Exact |
| Empty company folders (excluded) | 47 | 47 | Exact |
| Total CSV files scanned | 2,350 | 2,350 | Exact |
| Empty / header-only CSV files | 1,227 | 1,227 | Exact |
| Raw question records | 36,347 | 36,347 | Exact |
| Unique LeetCode questions (by canonical slug) | 3,396 | 3,396 | Exact |
| Duplicate records consolidated | 32,951 | 32,951 | Exact |
| Company–question unique associations | 16,922 | — | Derived |
| Distinct topic tags | 174 | — | Derived |
| Questions without topic tags | 42 | 42 | Exact |
| Questions in multiple companies | 2,377 | 2,377 | Exact |
| Questions in multiple time periods | 2,668 | 2,668 | Exact |
| Missing URLs | 0 | — | Clean |
| Invalid URLs | 0 | — | Clean |
| Unknown difficulty rows | 0 | — | Clean |
| Slug mismatches vs analysis CSV | 0 | — | Exact |
| Company unique count mismatches vs analysis CSV | 0 | — | Exact |

## Difficulty Breakdown (Unique Questions)

| Difficulty | Count | Share |
|---|---:|---:|
| Easy | 813 | 23.9% |
| Medium | 1,808 | 53.2% |
| Hard | 775 | 22.8% |
| Unknown | 0 | 0.0% |
| **Total** | **3,396** | **100.0%** |

## Source Time-Period Distribution

| Source File | Key | Total Files | Non-Empty Files | Raw Rows | Unique Questions |
|---|---|---:|---:|---:|---:|
| `1. Thirty Days.csv` | `30d` | 470 | 48 | 469 | 291 |
| `2. Three Months.csv` | `3m` | 470 | 111 | 1,952 | 814 |
| `3. Six Months.csv` | `6m` | 470 | 173 | 3,750 | 1,272 |
| `4. More Than Six Months.csv` | `gt6m` | 470 | 369 | 13,278 | 2,576 |
| `5. All.csv` | `all` | 470 | 422 | 16,898 | 3,396 |

> **Important**: `All` overlaps with the other four period files. Period counts are **never** summed together to compute unique question totals.

## Key Data Findings Discovered During Inspection

1. **Acceptance Rate Scaling Anomaly**: Across all 36,347 raw CSV rows, `Acceptance Rate` values fall strictly in `[0.0013448, 0.0094763]` (e.g., `Two Sum` is stored as `0.005803619600258055` rather than `58.04%` or `0.5804`). `scripts/process-dataset.mjs` detects this range programmatically and multiplies by `10,000` to display accurate percentages (`13.4%`–`94.8%`, e.g., `Two Sum = 58.0%`).
2. **Ola Cabs Empty `5. All.csv`**: Out of 423 active companies, 422 have a non-empty `5. All.csv`. **Ola Cabs** has **24** unique questions exclusively in `1. Thirty Days.csv` and empty CSVs for the remaining 4 periods. Unioning all 5 period CSVs preserves Ola Cabs accurately.
3. **42 Untagged Questions**: Real LeetCode questions (including JavaScript 30-day problems such as `cache-with-time-limit`, `flatten-deeply-nested-array`, and `create-hello-world-function`) have no topic tags in the source CSVs. No tags were fabricated; they are grouped honestly under **Untagged (No Topic Tag)**.
4. **No Official LeetCode Problem IDs / Statements / Video URLs**: The raw repository does not supply numeric problem IDs, problem statements, test cases, YouTube links, or editorial URLs. AlgoAtlas uses canonical slugs as stable IDs and never fabricates missing fields or external URLs.
5. **Licensing Check**: The upstream archive `leetcode-company-wise-problems-main.zip` contains `.gitignore` and `Readme.md` only — **no `LICENSE` file** was included. See `DEPLOYMENT_GUIDE.md` and `/terms`.

## Generated Runtime Artifacts

| File | Size (raw) | Contents |
|---|---:|---|
| `public/data/core.json` | 403.0 KB | Metadata, 174 topics, 423 company summaries, 3,396 unique questions |
| `public/data/company-mappings.json` | 658.2 KB | Per-company question indexes, period bitmasks & per-period source frequencies |
| `public/data/question-companies.json` | 226.0 KB | Reverse lookup: per-question list of asking companies |
| `data-source/validation-report.json` | — | Machine-readable validation & cross-check report |
