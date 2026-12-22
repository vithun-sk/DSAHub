import { MAIN_CATEGORIES, mapTagsToCategoryIds } from '../data/topicCategoryMapping.js';

/**
 * Dataset Service
 * Loads preprocessed normalized JSON datasets from /data/ and builds fast O(1) lookup indexes.
 * Preserves all 174 original topic tags as question metadata while exposing 15 structured main categories.
 */

export const DIFFICULTY_LABELS = ['Easy', 'Medium', 'Hard', 'Unknown'];

export const PERIOD_DEFS = [
  { key: '30d', label: 'Thirty Days', shortLabel: '30 Days', bit: 1 },
  { key: '3m', label: 'Three Months', shortLabel: '3 Months', bit: 2 },
  { key: '6m', label: 'Six Months', shortLabel: '6 Months', bit: 4 },
  { key: 'gt6m', label: 'More Than Six Months', shortLabel: '> 6 Months', bit: 8 },
  { key: 'all', label: 'All', shortLabel: 'All Time', bit: 16 },
];

export function decodePeriods(bitmask) {
  return PERIOD_DEFS.filter((p) => (bitmask & p.bit) !== 0);
}

let corePromise = null;
let coreDataCache = null;
let companyMappingsPromise = null;
let companyMappingsCache = null;
let questionCompaniesPromise = null;
let questionCompaniesCache = null;

function hydrateCore(raw) {
  const topics = raw.topics;
  const companies = raw.companies;

  const companyById = new Map();
  const companyByIdx = new Map();
  for (const c of companies) {
    companyById.set(c.id, c);
    companyByIdx.set(c.i, c);
  }

  const topicById = new Map();
  const topicByIdx = new Map();
  for (const t of topics) {
    topicById.set(t.id, t);
    topicByIdx.set(t.i, t);
  }

  // Hydrate compact tuple arrays into clean question objects once
  // Tuple schema: [slug, title, diffCode, maxFreq, acceptanceRate, topicIndices, periodsBitmask, companyCount]
  const questions = new Array(raw.questions.length);
  const questionById = new Map();
  const questionsByTopicIdx = Array.from({ length: topics.length }, () => []);
  const questionsByCategoryId = new Map(MAIN_CATEGORIES.map((c) => [c.id, []]));
  const categoryDiffCounts = new Map(MAIN_CATEGORIES.map((c) => [c.id, { easy: 0, medium: 0, hard: 0 }]));
  const untaggedQuestions = [];

  for (let i = 0; i < raw.questions.length; i++) {
    const t = raw.questions[i];
    const diff = DIFFICULTY_LABELS[t[2]] || 'Unknown';
    const topicIndices = t[5];
    const topicNames = topicIndices.map((ti) => topics[ti].name);
    const categoryIds = mapTagsToCategoryIds(topicNames);

    const q = {
      idx: i,
      id: t[0],
      canonicalSlug: t[0],
      title: t[1],
      titleLower: t[1].toLowerCase(),
      leetcodeUrl: `https://leetcode.com/problems/${t[0]}/`,
      difficulty: diff,
      diffCode: t[2],
      frequency: t[3],
      acceptanceRate: t[4],
      topicIndices,
      topics: topicNames,
      categoryIds,
      periodsBitmask: t[6],
      companyCount: t[7],
    };

    questions[i] = q;
    questionById.set(q.id, q);

    if (topicIndices.length === 0) {
      untaggedQuestions.push(q);
    } else {
      for (const ti of topicIndices) {
        questionsByTopicIdx[ti].push(q);
      }
      for (const cid of categoryIds) {
        questionsByCategoryId.get(cid).push(q);
        const dc = categoryDiffCounts.get(cid);
        if (t[2] === 0) dc.easy++;
        else if (t[2] === 1) dc.medium++;
        else if (t[2] === 2) dc.hard++;
      }
    }
  }

  const categories = MAIN_CATEGORIES.map((cat) => {
    const list = questionsByCategoryId.get(cat.id) || [];
    const dc = categoryDiffCounts.get(cat.id) || { easy: 0, medium: 0, hard: 0 };
    return {
      ...cat,
      count: list.length,
      easy: dc.easy,
      medium: dc.medium,
      hard: dc.hard,
    };
  });
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  return {
    meta: raw.meta,
    topics,
    categories,
    categoryById,
    questionsByCategoryId,
    companies,
    questions,
    untaggedQuestions,
    questionsByTopicIdx,
    questionById,
    companyById,
    companyByIdx,
    topicById,
    topicByIdx,
  };
}

export async function loadCoreDataset() {
  if (coreDataCache) return coreDataCache;
  if (!corePromise) {
    corePromise = fetch('/data/core.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load core dataset (HTTP ${res.status})`);
        return res.json();
      })
      .then((raw) => {
        coreDataCache = hydrateCore(raw);
        return coreDataCache;
      })
      .catch((err) => {
        corePromise = null;
        throw err;
      });
  }
  return corePromise;
}

export async function loadCompanyMappings() {
  if (companyMappingsCache) return companyMappingsCache;
  if (!companyMappingsPromise) {
    companyMappingsPromise = fetch('/data/company-mappings.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load company mappings (HTTP ${res.status})`);
        return res.json();
      })
      .then((data) => {
        companyMappingsCache = data;
        return data;
      })
      .catch((err) => {
        companyMappingsPromise = null;
        throw err;
      });
  }
  return companyMappingsPromise;
}

export async function loadQuestionCompanies() {
  if (questionCompaniesCache) return questionCompaniesCache;
  if (!questionCompaniesPromise) {
    questionCompaniesPromise = fetch('/data/question-companies.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load question-company mappings (HTTP ${res.status})`);
        return res.json();
      })
      .then((data) => {
        questionCompaniesCache = data;
        return data;
      })
      .catch((err) => {
        questionCompaniesPromise = null;
        throw err;
      });
  }
  return questionCompaniesPromise;
}

export function getCachedCompanyMappings() {
  return companyMappingsCache;
}

export function getCachedQuestionCompanies() {
  return questionCompaniesCache;
}
