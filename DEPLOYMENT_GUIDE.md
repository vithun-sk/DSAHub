# Deployment Guide — Vercel

## Prerequisites

- Node.js 18+ (tested on Node v24.14.1)
- npm 9+ (tested on npm 11.11.0)
- A Vercel account (free Hobby tier is sufficient for a static frontend)

## Local Build Verification

```bash
npm install
npm test        # Validates all JSON datasets, counts, slugs, and cross-checks
npm run build   # Produces optimized static bundle in dist/
npm run preview # Preview production build locally
```

## Vercel Configuration (`vercel.json`)

The repository includes a ready-to-use `vercel.json`:
- Rewrites all SPA routes (e.g., `/sheet`, `/companies/amazon`, `/questions/two-sum`) to `/index.html` while serving `/data/*`, `/assets/*`, and `/favicon.svg` directly.
- Applies `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` to `/data/*` JSON files for fast repeat visits.

## Deploying to Vercel

1. Push this project to a GitHub, GitLab, or Bitbucket repository (note: `.gitignore` excludes `node_modules/`, `dist/`, and the extracted `data-source/repo/` directory while keeping `public/data/` and `archives/` intact).
2. In the Vercel dashboard, click **Add New → Project** and import your repository.
3. Confirm settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
   - **Environment Variables**: None required (zero secrets, zero paid APIs).
4. Click **Deploy**.
5. After deployment, test deep-link routes directly (e.g., `/companies/amazon`, `/questions/two-sum`, `/aptitude`, `/privacy`) to verify SPA fallback works.

## Re-generating Dataset

If the source archive is updated later:

```bash
npm run data:process
npm test
npm run build
```

## Pre-Launch Legal & Attribution Checklist

- The included `leetcode-company-wise-problems-main.zip` archive did **not** contain an explicit `LICENSE` file. Do not assume unrestricted commercial redistribution rights; verify licensing with the upstream repository author before launching publicly or commercially.
- Keep attribution links and `/terms` and `/privacy` routes accessible in the footer.
- All Aptitude and Interview Preparation content is original practice material kept separate from the LeetCode dataset.
