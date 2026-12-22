# Implementation Inventory — DSAHub

| Area | File | Status | Notes |
|---|---|---|---|
| Data Pipeline | `scripts/process-dataset.mjs` | Verified | Parses 470 folders / 2,350 CSVs / 36,347 rows into compact JSON |
| Data Validation | `scripts/validate-data.mjs` | Verified | Validates slugs, symmetry, counts, cross-checks, and 15-category / 174-tag coverage |
| 15-Category Mapping | `src/data/topicCategoryMapping.js` | Verified | Maps 174 original tags → 15 main DSA categories |
| Dataset Service | `src/services/datasetService.js` | Verified | Cached lazy loaders, O(1) lookup maps, and 15-category hydration |
| Progress Service | `src/services/progressService.js` | Verified | `dsahub_user_state_v1`, dual legacy migration, safe sanitization, export/import |
| Contexts | `src/context/ThemeContext.jsx`, `DataContext.jsx`, `ProgressContext.jsx` | Implemented | Dark/Light theme, dataset lifecycle, single-source-of-truth progress store |
| App Shell & Footer | `src/components/layout/AppShell.jsx` | Implemented | Brand left (`DSAHub`), centered navbar, theme toggle + Settings right, `Developed by Vithun` footer |
| UI Primitives | `src/components/ui/Badges.jsx`, `QuestionRow.jsx`, `Pagination.jsx`, `NotesModal.jsx` | Implemented | Theme-aware CSS-variable UI components |
| Dashboard | `src/pages/DashboardPage.jsx` | Implemented | Circular progress ring, E/M/H cards, 15-category grid, continue learning, companies, activity strip |
| DSA Sheet | `src/pages/DsaSheetPage.jsx` | Implemented | Categorical default (no All Table toggle), single-open smooth accordion, 100/page pagination |
| Question Detail | `src/pages/QuestionDetailPage.jsx` | Implemented | Category badges, original tags, LeetCode link, **Asked at** company chips (`★` top), notes (notice removed) |
| Company Directory | `src/pages/CompaniesPage.jsx` | Implemented | Categorical A–Z list format (no grid), 423 active companies only |
| Company Detail | `src/pages/CompanyDetailPage.jsx` | Implemented | Non-empty period tabs, search, filters, sorting, pagination |
| My Revision | `src/pages/RevisionPage.jsx` | Implemented | 6 tabs (Bookmarked, Revision, Notes, Solved, Hard, Unsolved) |
| Settings | `src/pages/SettingsPage.jsx` | Implemented | Theme switcher, export/import/clear + dataset summary |
| Legal | `src/pages/LegalPages.jsx` | Implemented | Privacy Policy & Terms / Attribution |
| Styling & Config | `src/index.css`, `tailwind.config.js`, `vercel.json`, `public/favicon.svg`, `index.html` | Implemented | CSS-variable dark/light themes, smooth transitions, SPA rewrites |

**Removed:**
- `src/components/layout/GlobalSearchModal.jsx` (topbar search removed per request)
- `src/pages/AptitudePage.jsx`, `src/pages/InterviewPrepPage.jsx`, `src/data/aptitudeData.js`, `src/data/interviewData.js`
