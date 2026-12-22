# DSAHub — DSA & Company-Wise Interview Prep

A clean, minimal platform with **dark and light themes** focused on mastering Data Structures & Algorithms and company-wise LeetCode interview preparation (`3,396` unique questions, `423` active companies, `16,922` company-question associations, `174` original tags organized into **15 main DSA categories**).

## Key Features

- **Clean Centered Navigation**: Brand name on the left (`DSAHub`), centered navigation pill (`Dashboard`, `DSA Sheet`, `Companies`, `My Revision`), and theme toggle (Dark / Light) + Settings on the right.
- **Focused Dashboard**: Circular progress ring, Easy/Medium/Hard progress cards, 15-category Topic Progress grid, Continue Learning, Company Preparation progress, Recently Solved, Bookmarked, and Marked for Revision lists.
- **DSA Sheet (Categorical Default)**: Single-open smooth accordion layout covering all 15 main DSA categories plus a separate **Unclassified (No Topic Tag)** section for the 42 source-untagged questions. Left sidebar with study lists & 15 categories, central search/filters/sorting/100-per-page pagination, right searchable 423-company sidebar, and responsive mobile drawers.
- **Companies Directory (Categorical List)**: Alphabetically categorized list (A–Z & `#`) of all 423 active companies (47 empty source folders excluded) with search, sorting, difficulty bars, and per-company detail pages showing **only populated source period tabs**.
- **Question Detail Pages**: Canonical slug identity, main category badges, preserved original topic tags, difficulty, frequency, normalized acceptance rate, direct LeetCode link, personal notes, and compact **Asked at** company chips (with `★` highlighting top asking companies).
- **Unified Global Progress**: Single canonical solved/bookmark/revision/notes state per question stored locally in `localStorage` (`dsahub_user_state_v1`, with non-destructive migration from prior keys `algoatlas_user_state_v1` and `prepforge_user_state_v1`). Supports JSON export/import and reset.
- **My Revision**: Dedicated tabs for Bookmarked, Marked for Revision, With Notes, Recently Solved, Hard/Difficult, and Unsolved questions.

## Routes

- `/` — Dashboard
- `/sheet` — DSA Sheet
- `/questions/:slug` — Question Detail
- `/companies` — Companies (Categorical List)
- `/companies/:companyId` — Company Detail
- `/revision` — My Revision
- `/settings` — Settings & Data Management
- `/privacy` — Privacy Policy
- `/terms` — Terms & Attribution

## Quick Start

```bash
npm install
npm test        # Validate processed JSON datasets & 15-category / 174-tag coverage
npm run dev     # Start local dev server
npm run build   # Build production bundle into dist/
npm run preview # Preview production build locally
```

## Credit & Attribution

Developed by **Vithun**.

The company-wise question index is generated from `archives/leetcode-company-wise-problems-main.zip` (snapshot dated June 1, 2025) and validated against `archives/files(1).zip`. Both original archives are preserved unmodified. Because the upstream archive did not contain a `LICENSE` file, review redistribution terms before public or commercial deployment.
