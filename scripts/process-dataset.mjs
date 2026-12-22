import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve('data-source/repo/leetcode-company-wise-problems-main');
const ANALYSIS_DIR = path.resolve('data-source/analysis');
const OUT_DIR = path.resolve('public/data');
const REPORT_OUT = path.resolve('data-source/validation-report.json');

// Proper RFC-4180 CSV parser
function parseCSV(text) {
  // Strip UTF-8 BOM if present
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else if (ch === '\n') {
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }
  return rows;
}

const PERIOD_MAP = [
  { match: '1. Thirty Days.csv', key: '30d', label: 'Thirty Days' },
  { match: '2. Three Months.csv', key: '3m', label: 'Three Months' },
  { match: '3. Six Months.csv', key: '6m', label: 'Six Months' },
  { match: '4. More Than Six Months.csv', key: 'gt6m', label: 'More Than Six Months' },
  { match: '5. All.csv', key: 'all', label: 'All' },
];

const PERIOD_BIT = { '30d': 1, '3m': 2, '6m': 4, 'gt6m': 8, 'all': 16 };
const PERIOD_KEYS = ['30d', '3m', '6m', 'gt6m', 'all'];

function getPeriodInfo(filename) {
  const found = PERIOD_MAP.find((p) => p.match.toLowerCase() === filename.toLowerCase());
  if (found) return found;
  const lower = filename.toLowerCase();
  if (lower.includes('thirty') || lower.includes('30')) return PERIOD_MAP[0];
  if (lower.includes('three month') || lower.includes('90')) return PERIOD_MAP[1];
  if (lower.includes('more than six')) return PERIOD_MAP[3];
  if (lower.includes('six month')) return PERIOD_MAP[2];
  if (lower.includes('all')) return PERIOD_MAP[4];
  return null;
}

function normalizeUrlAndSlug(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return { valid: false, reason: 'missing' };
  let trimmed = rawUrl.trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'invalid_url', raw: trimmed };
  }
  if (!parsed.hostname.includes('leetcode.')) {
    return { valid: false, reason: 'non_leetcode', raw: trimmed };
  }
  const match = parsed.pathname.match(/\/problems\/([^/?#]+)/i);
  if (!match || !match[1]) {
    return { valid: false, reason: 'no_slug', raw: trimmed };
  }
  const slug = match[1].toLowerCase().trim();
  const canonicalUrl = `https://leetcode.com/problems/${slug}`;
  return { valid: true, slug, canonicalUrl };
}

function normalizeDifficulty(raw) {
  const val = (raw || '').trim().toUpperCase();
  if (val === 'EASY') return 'Easy';
  if (val === 'MEDIUM') return 'Medium';
  if (val === 'HARD') return 'Hard';
  return 'Unknown';
}

function slugifyId(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseAcceptanceRate(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const n = Number(String(raw).replace('%', '').trim());
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function parseFrequency(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const n = Number(String(raw).trim());
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function main() {
  if (!fs.existsSync(REPO_ROOT)) {
    throw new Error(`Repository root not found: ${REPO_ROOT}`);
  }

  const companyDirs = fs
    .readdirSync(REPO_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));

  let totalCsvFiles = 0;
  let emptySourceFiles = 0; // header-only or completely empty
  let unexpectedFiles = [];
  let rawRecordCount = 0;
  let missingUrlCount = 0;
  let invalidUrlCount = 0;
  const invalidUrlSamples = [];
  let unknownDifficultyCount = 0;
  const rawHeadersSet = new Set();

  // Acceptance rate diagnostics
  let accMin = Infinity;
  let accMax = -Infinity;
  let accGt001 = 0;
  let accGt1 = 0;
  let accCount = 0;

  // Source period distribution (raw rows & unique questions)
  const periodRawCounts = { '30d': 0, '3m': 0, '6m': 0, 'gt6m': 0, 'all': 0 };
  const periodFileCounts = { '30d': 0, '3m': 0, '6m': 0, 'gt6m': 0, 'all': 0 };
  const periodNonEmptyFileCounts = { '30d': 0, '3m': 0, '6m': 0, 'gt6m': 0, 'all': 0 };
  const periodUniqueQuestions = {
    '30d': new Set(),
    '3m': new Set(),
    '6m': new Set(),
    'gt6m': new Set(),
    'all': new Set(),
  };

  // Canonical entities
  // slug -> question object
  const questionsMap = new Map();
  // topicName -> { id, name, slug, questionSet }
  const topicsMap = new Map();
  // companyName -> { id, name, slug, questionMap: Map<qSlug, { periodsMask, maxFreq, periodFreqs }> }
  const companiesRaw = [];
  const emptyCompanies = [];

  for (const companyName of companyDirs) {
    const companyPath = path.join(REPO_ROOT, companyName);
    const entries = fs.readdirSync(companyPath, { withFileTypes: true });
    const csvFiles = entries.filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.csv'));
    totalCsvFiles += csvFiles.length;

    const companyId = slugifyId(companyName) || companyName.toLowerCase();
    const companyQuestions = new Map(); // slug -> { bitmask, maxFreq, freqByPeriod: {} }
    let companyRawRows = 0;

    for (const file of csvFiles) {
      const period = getPeriodInfo(file.name);
      if (!period) {
        unexpectedFiles.push(`${companyName}/${file.name}`);
        continue;
      }
      periodFileCounts[period.key]++;

      const content = fs.readFileSync(path.join(companyPath, file.name), 'utf8');
      const rows = parseCSV(content);
      if (rows.length <= 1) {
        emptySourceFiles++;
        continue;
      }
      periodNonEmptyFileCounts[period.key]++;

      const header = rows[0].map((h) => h.trim().toLowerCase());
      rawHeadersSet.add(header.join('|'));

      const idxDiff = header.indexOf('difficulty');
      const idxTitle = header.indexOf('title');
      const idxFreq = header.indexOf('frequency');
      const idxAcc = header.indexOf('acceptance rate');
      const idxLink = header.indexOf('link');
      const idxTopics = header.indexOf('topics');

      for (let r = 1; r < rows.length; r++) {
        const cols = rows[r];
        if (!cols || cols.every((c) => !c || !c.trim())) continue;

        rawRecordCount++;
        companyRawRows++;
        periodRawCounts[period.key]++;

        const rawLink = idxLink >= 0 ? cols[idxLink] : '';
        const urlInfo = normalizeUrlAndSlug(rawLink);
        if (!urlInfo.valid) {
          if (urlInfo.reason === 'missing') missingUrlCount++;
          else {
            invalidUrlCount++;
            if (invalidUrlSamples.length < 10) {
              invalidUrlSamples.push({ file: `${companyName}/${file.name}`, row: r + 1, raw: urlInfo.raw, reason: urlInfo.reason });
            }
          }
          continue;
        }

        const { slug, canonicalUrl } = urlInfo;
        const rawTitle = (idxTitle >= 0 ? cols[idxTitle] : '').trim();
        const difficulty = normalizeDifficulty(idxDiff >= 0 ? cols[idxDiff] : '');
        if (difficulty === 'Unknown') unknownDifficultyCount++;

        const freq = parseFrequency(idxFreq >= 0 ? cols[idxFreq] : '');
        const rawAcc = parseAcceptanceRate(idxAcc >= 0 ? cols[idxAcc] : '');
        if (rawAcc !== null) {
          accCount++;
          if (rawAcc < accMin) accMin = rawAcc;
          if (rawAcc > accMax) accMax = rawAcc;
          if (rawAcc > 0.01) accGt001++;
          if (rawAcc > 1) accGt1++;
        }

        const rawTopics = idxTopics >= 0 ? (cols[idxTopics] || '').trim() : '';
        const parsedTopics = rawTopics
          ? rawTopics
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [];

        periodUniqueQuestions[period.key].add(slug);

        // Upsert canonical question
        let q = questionsMap.get(slug);
        if (!q) {
          q = {
            id: slug,
            canonicalSlug: slug,
            title: rawTitle || slug,
            leetcodeUrl: canonicalUrl,
            difficulty,
            maxFrequency: freq ?? 0,
            hasFrequency: freq !== null,
            accValues: rawAcc !== null ? [rawAcc] : [],
            topicsSet: new Set(parsedTopics),
            companiesSet: new Set([companyId]),
            periodsBitmask: PERIOD_BIT[period.key],
            rawOccurrences: 1,
          };
          questionsMap.set(slug, q);
        } else {
          q.rawOccurrences++;
          if ((!q.title || q.title === slug) && rawTitle) q.title = rawTitle;
          if (q.difficulty === 'Unknown' && difficulty !== 'Unknown') q.difficulty = difficulty;
          if (freq !== null) {
            q.hasFrequency = true;
            if (freq > q.maxFrequency) q.maxFrequency = freq;
          }
          if (rawAcc !== null) q.accValues.push(rawAcc);
          for (const t of parsedTopics) q.topicsSet.add(t);
          q.companiesSet.add(companyId);
          q.periodsBitmask |= PERIOD_BIT[period.key];
        }

        // Track topics
        for (const t of parsedTopics) {
          let topicObj = topicsMap.get(t);
          if (!topicObj) {
            topicObj = {
              id: slugifyId(t),
              name: t,
              questionsSet: new Set(),
            };
            topicsMap.set(t, topicObj);
          }
          topicObj.questionsSet.add(slug);
        }

        // Track company-question association
        let cq = companyQuestions.get(slug);
        if (!cq) {
          cq = {
            bitmask: PERIOD_BIT[period.key],
            maxFreq: freq ?? 0,
            freqByPeriod: freq !== null ? { [period.key]: Math.round(freq * 10) / 10 } : {},
          };
          companyQuestions.set(slug, cq);
        } else {
          cq.bitmask |= PERIOD_BIT[period.key];
          if (freq !== null) {
            if (freq > cq.maxFreq) cq.maxFreq = freq;
            const prev = cq.freqByPeriod[period.key];
            if (prev === undefined || freq > prev) {
              cq.freqByPeriod[period.key] = Math.round(freq * 10) / 10;
            }
          }
        }
      }
    }

    if (companyQuestions.size === 0) {
      emptyCompanies.push(companyName);
    } else {
      companiesRaw.push({
        id: companyId,
        name: companyName,
        rawRows: companyRawRows,
        questionsMap: companyQuestions,
      });
    }
  }

  // Handle any duplicate company IDs (just in case of casing/punctuation collisions)
  const seenCompanyIds = new Map();
  for (const c of companiesRaw) {
    if (seenCompanyIds.has(c.id)) {
      const count = seenCompanyIds.get(c.id) + 1;
      seenCompanyIds.set(c.id, count);
      c.id = `${c.id}-${count}`;
    } else {
      seenCompanyIds.set(c.id, 1);
    }
  }
  // Re-map companyId on questions using canonical company object map? Better: check if any collided
  const idCollisions = [...seenCompanyIds.entries()].filter(([, v]) => v > 1);

  // Determine acceptance rate scaling factor objectively from actual distribution
  // If >99% of values are <= 0.01, values were divided by 100 twice (e.g. 0.005804 => 58.04%).
  let accScaleFactor = 1;
  let accScaleNote = 'Values appear to already be in percentage 0..100 scale.';
  if (accMax <= 0.015 && accCount > 0) {
    accScaleFactor = 10000;
    accScaleNote = 'Raw CSV Acceptance Rate values are in [0, 0.01] range (e.g., 0.005804 for Two Sum = 58.0%). Multiplied by 10,000 to normalize to percentage (0-100%).';
  } else if (accMax <= 1.0 && accCount > 0) {
    accScaleFactor = 100;
    accScaleNote = 'Raw CSV Acceptance Rate values are in [0, 1] fraction range. Multiplied by 100 to normalize to percentage.';
  }

  // Sort questions stably (by frequency desc, then company count desc, then title asc)
  const sortedQuestions = [...questionsMap.values()].sort((a, b) => {
    if (b.companiesSet.size !== a.companiesSet.size) return b.companiesSet.size - a.companiesSet.size;
    if (b.maxFrequency !== a.maxFrequency) return b.maxFrequency - a.maxFrequency;
    return a.title.localeCompare(b.title);
  });

  // Assign compact integer indices for ultra-fast, tiny JSON lookups
  const qSlugToIdx = new Map();
  sortedQuestions.forEach((q, idx) => qSlugToIdx.set(q.canonicalSlug, idx));

  const sortedTopics = [...topicsMap.values()].sort((a, b) => b.questionsSet.size - a.questionsSet.size || a.name.localeCompare(b.name));
  const topicNameToIdx = new Map();
  sortedTopics.forEach((t, idx) => topicNameToIdx.set(t.name, idx));

  // Ensure unique topic IDs
  const seenTopicIds = new Set();
  const topicsOut = sortedTopics.map((t, idx) => {
    let tid = t.id || `topic-${idx}`;
    if (seenTopicIds.has(tid)) tid = `${tid}-${idx}`;
    seenTopicIds.add(tid);
    return {
      i: idx,
      id: tid,
      name: t.name,
      count: t.questionsSet.size,
      // Difficulty breakdown computed below
      easy: 0,
      medium: 0,
      hard: 0,
    };
  });

  // Build questions output array & count missing topics
  let missingTopicCount = 0;
  let multiCompanyQuestions = 0;
  let multiPeriodQuestions = 0;
  const difficultyTotals = { Easy: 0, Medium: 0, Hard: 0, Unknown: 0 };

  const questionsOut = sortedQuestions.map((q, idx) => {
    const topicIndices = [...q.topicsSet].map((name) => topicNameToIdx.get(name)).sort((a, b) => a - b);
    if (topicIndices.length === 0) missingTopicCount++;

    difficultyTotals[q.difficulty] = (difficultyTotals[q.difficulty] || 0) + 1;
    for (const ti of topicIndices) {
      if (q.difficulty === 'Easy') topicsOut[ti].easy++;
      else if (q.difficulty === 'Medium') topicsOut[ti].medium++;
      else if (q.difficulty === 'Hard') topicsOut[ti].hard++;
    }

    if (q.companiesSet.size > 1) multiCompanyQuestions++;
    // Count how many bits set in periodsBitmask
    let bits = 0;
    for (const pk of PERIOD_KEYS) {
      if (q.periodsBitmask & PERIOD_BIT[pk]) bits++;
    }
    if (bits > 1) multiPeriodQuestions++;

    // Average/median acceptance rate normalized to 0..100 with 1 decimal
    let acceptanceRate = null;
    if (q.accValues.length > 0) {
      const sortedAcc = [...q.accValues].sort((a, b) => a - b);
      const mid = sortedAcc[Math.floor(sortedAcc.length / 2)];
      acceptanceRate = Math.round(mid * accScaleFactor * 10) / 10;
    }

    const diffCode = q.difficulty === 'Easy' ? 0 : q.difficulty === 'Medium' ? 1 : q.difficulty === 'Hard' ? 2 : 3;

    return [
      q.canonicalSlug,                              // 0: id / canonicalSlug
      q.title,                                      // 1: title
      diffCode,                                     // 2: diff (0=Easy,1=Medium,2=Hard,3=Unknown)
      q.hasFrequency ? Math.round(q.maxFrequency * 10) / 10 : null, // 3: maxFrequency
      acceptanceRate,                               // 4: acceptanceRate (0-100%)
      topicIndices,                                 // 5: topic indices
      q.periodsBitmask,                             // 6: periods bitmask (1=30d,2=3m,4=6m,8=gt6m,16=all)
      q.companiesSet.size,                          // 7: company count
    ];
  });

  // Sort companies alphabetically (case-insensitive)
  companiesRaw.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

  const companiesOut = [];
  let totalCompanyQuestionMappings = 0;
  // Also build reverse mapping: qIdx -> array of [companyIdx, bitmask, maxFreq]
  const questionCompanies = Array.from({ length: sortedQuestions.length }, () => []);
  // Per-company detailed question list stored cleanly in a separate chunk so initial load stays ultra-fast
  const companyMappingsOut = []; // parallel to companiesOut: [[qIdx, bitmask, maxFreq, [f30,f3m,f6m,fgt6m,fall]]]

  companiesRaw.forEach((c, cIdx) => {
    let easy = 0;
    let medium = 0;
    let hard = 0;
    const periodCounts = { '30d': 0, '3m': 0, '6m': 0, 'gt6m': 0, 'all': 0 };
    const mappings = [];

    for (const [slug, cq] of c.questionsMap.entries()) {
      const qIdx = qSlugToIdx.get(slug);
      if (qIdx === undefined) continue;
      totalCompanyQuestionMappings++;

      const diffCode = questionsOut[qIdx][2];
      if (diffCode === 0) easy++;
      else if (diffCode === 1) medium++;
      else if (diffCode === 2) hard++;

      for (const pk of PERIOD_KEYS) {
        if (cq.bitmask & PERIOD_BIT[pk]) periodCounts[pk]++;
      }

      const maxFreq = Math.round(cq.maxFreq * 10) / 10;
      const periodFreqs = PERIOD_KEYS.map((pk) => (cq.freqByPeriod[pk] !== undefined ? cq.freqByPeriod[pk] : null));
      mappings.push([qIdx, cq.bitmask, maxFreq, periodFreqs]);
      questionCompanies[qIdx].push([cIdx, cq.bitmask, maxFreq]);
    }

    // Sort mappings by maxFreq desc, then title asc
    mappings.sort((a, b) => b[2] - a[2] || questionsOut[a[0]][1].localeCompare(questionsOut[b[0]][1]));

    companiesOut.push({
      i: cIdx,
      id: c.id,
      name: c.name,
      totalUnique: mappings.length,
      rawRows: c.rawRows,
      easy,
      medium,
      hard,
      periods: periodCounts,
    });
    companyMappingsOut.push(mappings);
  });

  // Sort reverse company mapping per question by sourceFrequency desc then name asc
  for (const list of questionCompanies) {
    list.sort((a, b) => b[2] - a[2] || companiesOut[a[0]].name.localeCompare(companiesOut[b[0]].name));
  }

  // Also cross-validate against data-source/analysis CSVs
  const analysisStats = {};
  const uniqueAnalysisPath = path.join(ANALYSIS_DIR, 'all_unique_leetcode_questions.csv');
  if (fs.existsSync(uniqueAnalysisPath)) {
    const aRows = parseCSV(fs.readFileSync(uniqueAnalysisPath, 'utf8'));
    const aHeader = aRows[0].map((h) => h.trim());
    const idxSlug = aHeader.indexOf('Canonical_Slug');
    const analysisSlugs = new Set();
    for (let i = 1; i < aRows.length; i++) {
      const slug = (aRows[i][idxSlug] || '').trim().toLowerCase();
      if (slug) analysisSlugs.add(slug);
    }
    const onlyInRaw = [...questionsMap.keys()].filter((s) => !analysisSlugs.has(s));
    const onlyInAnalysis = [...analysisSlugs].filter((s) => !questionsMap.has(s));
    analysisStats.allUniqueCsvRows = aRows.length - 1;
    analysisStats.uniqueSlugsInAnalysis = analysisSlugs.size;
    analysisStats.onlyInRawCount = onlyInRaw.length;
    analysisStats.onlyInRawSamples = onlyInRaw.slice(0, 10);
    analysisStats.onlyInAnalysisCount = onlyInAnalysis.length;
    analysisStats.onlyInAnalysisSamples = onlyInAnalysis.slice(0, 10);
  }

  const companyAnalysisPath = path.join(ANALYSIS_DIR, 'company_question_statistics.csv');
  if (fs.existsSync(companyAnalysisPath)) {
    const cRows = parseCSV(fs.readFileSync(companyAnalysisPath, 'utf8'));
    const cHeader = cRows[0].map((h) => h.trim());
    const idxCompany = cHeader.indexOf('Company');
    const idxUnique = cHeader.indexOf('Unique_Questions');
    let nonEmptyInAnalysis = 0;
    let emptyInAnalysis = 0;
    const companyMismatches = [];
    const ourCompanyMap = new Map(companiesOut.map((c) => [c.name, c.totalUnique]));
    for (let i = 1; i < cRows.length; i++) {
      const name = (cRows[i][idxCompany] || '').trim();
      const u = Number(cRows[i][idxUnique] || 0);
      if (u > 0) nonEmptyInAnalysis++;
      else emptyInAnalysis++;
      const ours = ourCompanyMap.get(name) || 0;
      if (ours !== u) {
        companyMismatches.push({ company: name, analysis: u, ours });
      }
    }
    analysisStats.companyStatsRows = cRows.length - 1;
    analysisStats.activeCompaniesInAnalysis = nonEmptyInAnalysis;
    analysisStats.emptyCompaniesInAnalysis = emptyInAnalysis;
    analysisStats.companyUniqueCountMismatches = companyMismatches.slice(0, 20);
    analysisStats.companyUniqueCountMismatchTotal = companyMismatches.length;
  }

  // Write outputs
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const meta = {
    sourceRepository: 'leetcode-company-wise-problems-main',
    sourceUpdatedDate: '2025-06-01',
    generatedAt: new Date().toISOString(),
    periodDefinitions: PERIOD_MAP.map((p) => ({
      key: p.key,
      label: p.label,
      bit: PERIOD_BIT[p.key],
    })),
    acceptanceRateNormalization: {
      rawMin: Number.isFinite(accMin) ? accMin : null,
      rawMax: Number.isFinite(accMax) ? accMax : null,
      scaleFactor: accScaleFactor,
      note: accScaleNote,
    },
    counts: {
      totalCompanyFolders: companyDirs.length,
      validCompanies: companiesOut.length,
      emptyCompanies: emptyCompanies.length,
      totalCsvFiles,
      emptySourceFiles,
      rawRecords: rawRecordCount,
      uniqueQuestions: questionsOut.length,
      duplicatesRemoved: rawRecordCount - questionsOut.length,
      companyQuestionAssociations: totalCompanyQuestionMappings,
      topics: topicsOut.length,
      missingTopicQuestions: missingTopicCount,
      multiCompanyQuestions,
      multiPeriodQuestions,
      missingUrlCount,
      invalidUrlCount,
      unknownDifficultyCount,
      difficultyTotals,
    },
    periodDistribution: PERIOD_MAP.map((p) => ({
      key: p.key,
      label: p.label,
      totalFiles: periodFileCounts[p.key],
      nonEmptyFiles: periodNonEmptyFileCounts[p.key],
      rawRows: periodRawCounts[p.key],
      uniqueQuestions: periodUniqueQuestions[p.key].size,
    })),
  };

  // 1. Core dataset (compact: meta, topics, questions, companies summary)
  const corePayload = {
    meta,
    topics: topicsOut,
    companies: companiesOut,
    questions: questionsOut,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'core.json'), JSON.stringify(corePayload));

  // 2. Company -> questions mappings (loaded on demand or lazily cached)
  fs.writeFileSync(path.join(OUT_DIR, 'company-mappings.json'), JSON.stringify(companyMappingsOut));

  // 3. Question -> companies reverse mappings (loaded on demand for question detail / revision)
  fs.writeFileSync(path.join(OUT_DIR, 'question-companies.json'), JSON.stringify(questionCompanies));

  // 4. Full validation report
  const validationReport = {
    ...meta,
    rawHeaders: [...rawHeadersSet],
    idCollisions,
    unexpectedFiles,
    emptyCompaniesList: emptyCompanies,
    invalidUrlSamples,
    acceptanceRateStats: {
      count: accCount,
      rawMin: accMin,
      rawMax: accMax,
      countGt001: accGt001,
      countGt1: accGt1,
    },
    crossValidationWithAnalysisPackage: analysisStats,
  };
  fs.writeFileSync(REPORT_OUT, JSON.stringify(validationReport, null, 2));

  console.log('=== DATASET PROCESSING COMPLETE ===');
  console.log(JSON.stringify(meta.counts, null, 2));
  console.log('--- Acceptance Rate Stats ---');
  console.log(JSON.stringify(validationReport.acceptanceRateStats, null, 2));
  console.log('--- Period Distribution ---');
  console.log(JSON.stringify(meta.periodDistribution, null, 2));
  console.log('--- Cross Validation ---');
  console.log(JSON.stringify(analysisStats, null, 2));
  console.log('--- Output File Sizes (bytes) ---');
  for (const f of ['core.json', 'company-mappings.json', 'question-companies.json']) {
    const size = fs.statSync(path.join(OUT_DIR, f)).size;
    console.log(`${f}: ${(size / 1024).toFixed(1)} KB`);
  }
}

main();
