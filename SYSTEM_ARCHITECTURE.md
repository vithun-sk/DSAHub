# System Architecture — DSAHub

DSAHub is a focused, frontend-only SPA built with **React 19**, **Vite 6**, **JavaScript/JSX**, **Tailwind CSS 3**, **React Router 7**, and **Lucide React**.

## Layer Architecture

```text
data-source/ (source archives + validation report)
   │
   ▼  scripts/process-dataset.mjs
public/data/
   ├── core.json                (403.0 KB — meta, 174 tags, 423 active companies, 3,396 questions)
   ├── company-mappings.json    (658.2 KB — lazy-loaded company → question mappings)
   └── question-companies.json  (226.0 KB — lazy-loaded question → company reverse index)
   │
   ▼
src/data/topicCategoryMapping.js (15 main DSA categories mapping all 174 original tags)
   │
   ▼
src/services/
   ├── datasetService.js        (cached async loaders + O(1) lookup maps + 15-category hydration)
   └── progressService.js       (LocalStorage persistence, legacy migration, import/export)
   │
   ▼
src/context/ (ThemeContext, DataContext, ProgressContext)
   │
   ▼
src/pages/ & src/components/ (9 lazy-loaded routes + CSS-variable Dark/Light theme primitives)
```

## Active Routes

| Route | Component | Purpose |
|---|---|---|
| `/` | `DashboardPage` | Overall progress ring, Easy/Medium/Hard, 15-category grid, continue learning, companies, activity lists |
| `/sheet` | `DsaSheetPage` | 3-area categorical DSA Sheet with 15 main categories + Unclassified section, single-open smooth accordions, 100/page pagination |
| `/questions/:slug` | `QuestionDetailPage` | Canonical metadata, main category badges, original tags, LeetCode link, compact **Asked at** company chips, notes |
| `/companies` | `CompaniesPage` | Categorical A–Z list of all 423 active companies (zero-question companies excluded) |
| `/companies/:companyId` | `CompanyDetailPage` | Non-empty source period tabs, filters, sorting, pagination |
| `/revision` | `RevisionPage` | Bookmarked, revision flags, notes, hard, solved & unsolved lists |
| `/settings` | `SettingsPage` | Theme selector, export/import/clear progress, dataset summary |
| `/privacy` | `PrivacyPolicyPage` | Local-storage privacy policy |
| `/terms` | `TermsPage` | Dataset attribution & licensing notice |
