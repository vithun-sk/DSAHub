# Data Model — DSAHub

## Canonical Identity Rule

Every LeetCode problem uses its normalized lowercase URL slug (e.g., `two-sum`) as its single canonical ID across topics, categories, companies, bookmarks, notes, revision flags, and solved statuses.

## Static Dataset Entities (`public/data/`)
- **`core.json`**: `meta`, `topics[]` (174 original tags), `companies[]` (423 active), `questions[]` (3,396 unique tuples).
- **`company-mappings.json`**: parallel array indexed by `company.i` with per-period frequencies & bitmasks.
- **`question-companies.json`**: parallel array indexed by `question.idx` with asking company indexes.

## Hydrated Category Layer (`src/data/topicCategoryMapping.js` + `datasetService.js`)
- **`categories[]`**: 15 structured main DSA categories covering all 174 original tags.
- **`untaggedQuestions[]`**: 42 questions without original topic tags (isolated under **Unclassified (No Topic Tag)**).

## User State & Theme Persistence
- **User Progress (`localStorage` key: `dsahub_user_state_v1`)**: automatic non-destructive migration from prior keys (`algoatlas_user_state_v1`, `prepforge_user_state_v1`).
- **Theme Preference (`localStorage` key: `dsahub_theme`)**: `'dark'` (default) or `'light'`.
