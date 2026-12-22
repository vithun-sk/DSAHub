# Bug Tracker — AlgoAtlas

| ID | Severity | Area | Summary | Status |
|---|---|---|---|---|
| BUG-001 | High | Data Pipeline | Raw CSV `Acceptance Rate` values were scaled by `1e-4` (e.g., `0.005804` for Two Sum). Auto-detected and normalized `× 10,000` to `58.0%`. | Fixed & Verified |
| BUG-002 | Medium | Build Tooling | Native `.node` binaries (`@rollup/rollup-win32-x64-msvc`, `@tailwindcss/oxide`, `lightningcss`) blocked by Windows Application Control policy. Switched to `@rollup/wasm-node` + pure-JS `tailwindcss@3`. | Fixed & Verified |
| BUG-003 | Medium | Aptitude Content | Draft phrasing in `logic-02` and duplicate option in `verbal-09` corrected. | Fixed & Verified |
| BUG-004 | Low | Header UI (`AppShell.jsx`) | `Ctrl K` badge wrapped onto two lines on narrow desktop widths. Added `shrink-0 whitespace-nowrap leading-none`. | Fixed (rebuild verified) |
| BUG-005 | Low | Notes Modal (`NotesModal.jsx`) | Added explicit `Close` button alongside `Clear` and `Save Notes`. | Fixed (rebuild verified) |
| BUG-006 | High | DSA Sheet Accordion (`DsaSheetPage.jsx`) | Closing `Array` snapped it back open due to `useEffect` watching `expandedTopics.size === 0`; sidebar switched to flat table view instead of accordion; multiple panels could stay open. Replaced with single `expandedCategoryId` + `hasInitializedRef` + URL query sync + `stopPropagation()` on nested actions. | Fixed (code & build verified; live browser re-test pending quota) |
| BUG-007 | Low | `AppShell.jsx` BrandMark | Removed unused `h-4.5 w-4.5` class alongside `h-[18px] w-[18px]`. | Fixed (rebuild verified) |
| OBS-001 | Low | Mobile Tables (`390×844`) | Page has zero horizontal overflow; inner 600px question table scrolls horizontally within its rounded card. | Open (optional card view) |
| OBS-002 | Low | `package-lock.json` | Root name still references old slug until next `npm install`. | Open (cosmetic) |
