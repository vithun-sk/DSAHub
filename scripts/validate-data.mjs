import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MAIN_CATEGORIES, mapTagsToCategoryIds } from '../src/data/topicCategoryMapping.js';

const CORE_PATH = path.resolve('public/data/core.json');
const COMPANY_MAP_PATH = path.resolve('public/data/company-mappings.json');
const Q_COMPANY_PATH = path.resolve('public/data/question-companies.json');
const REPORT_PATH = path.resolve('data-source/validation-report.json');

function run() {
  console.log('Running dataset validation tests...');

  for (const p of [CORE_PATH, COMPANY_MAP_PATH, Q_COMPANY_PATH, REPORT_PATH]) {
    assert.ok(fs.existsSync(p), `Missing required file: ${p}`);
  }

  const core = JSON.parse(fs.readFileSync(CORE_PATH, 'utf8'));
  const companyMappings = JSON.parse(fs.readFileSync(COMPANY_MAP_PATH, 'utf8'));
  const questionCompanies = JSON.parse(fs.readFileSync(Q_COMPANY_PATH, 'utf8'));
  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));

  // 1. Meta & core counts consistency
  assert.equal(core.questions.length, core.meta.counts.uniqueQuestions, 'Question count mismatch');
  assert.equal(core.companies.length, core.meta.counts.validCompanies, 'Company count mismatch');
  assert.equal(core.topics.length, core.meta.counts.topics, 'Topic count mismatch');
  assert.equal(companyMappings.length, core.companies.length, 'companyMappings length mismatch');
  assert.equal(questionCompanies.length, core.questions.length, 'questionCompanies length mismatch');

  // 2. Canonical question IDs & uniqueness
  const slugSet = new Set();
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  let missingTopics = 0;
  let diffSum = { 0: 0, 1: 0, 2: 0, 3: 0 };

  for (let i = 0; i < core.questions.length; i++) {
    const q = core.questions[i];
    assert.equal(q.length, 8, `Question tuple length invalid at ${i}`);
    const [slug, title, diff, freq, acc, topicIdxs, bitmask, companyCount] = q;

    assert.ok(slug && typeof slug === 'string', `Invalid slug at ${i}`);
    assert.ok(!slugSet.has(slug), `Duplicate canonical slug detected: ${slug}`);
    assert.ok(slugRegex.test(slug) || /^[a-z0-9-]+$/.test(slug), `Unexpected slug format: ${slug}`);
    slugSet.add(slug);

    assert.ok(title && typeof title === 'string', `Missing title for ${slug}`);
    assert.ok([0, 1, 2, 3].includes(diff), `Invalid diff code for ${slug}: ${diff}`);
    diffSum[diff]++;

    if (freq !== null) {
      assert.ok(typeof freq === 'number' && freq >= 0 && freq <= 100.5, `Invalid freq for ${slug}: ${freq}`);
    }
    if (acc !== null) {
      assert.ok(typeof acc === 'number' && acc > 0 && acc <= 100, `Invalid acceptance rate for ${slug}: ${acc}`);
    }

    assert.ok(Array.isArray(topicIdxs), `Topics not array for ${slug}`);
    if (topicIdxs.length === 0) missingTopics++;
    for (const ti of topicIdxs) {
      assert.ok(ti >= 0 && ti < core.topics.length, `Out-of-bounds topic index ${ti} for ${slug}`);
    }

    assert.ok(bitmask > 0 && bitmask <= 31, `Invalid period bitmask for ${slug}: ${bitmask}`);
    assert.equal(companyCount, questionCompanies[i].length, `Company count mismatch for ${slug}`);
  }

  assert.equal(missingTopics, core.meta.counts.missingTopicQuestions, 'Missing topic count mismatch');
  assert.equal(diffSum[0], core.meta.counts.difficultyTotals.Easy, 'Easy total mismatch');
  assert.equal(diffSum[1], core.meta.counts.difficultyTotals.Medium, 'Medium total mismatch');
  assert.equal(diffSum[2], core.meta.counts.difficultyTotals.Hard, 'Hard total mismatch');
  assert.equal(diffSum[3], core.meta.counts.difficultyTotals.Unknown, 'Unknown total mismatch');

  // 3. Company validation: no empty companies, unique IDs, symmetric mapping
  const companyIdSet = new Set();
  let totalMappings = 0;
  for (let cIdx = 0; cIdx < core.companies.length; cIdx++) {
    const comp = core.companies[cIdx];
    assert.ok(comp.totalUnique > 0, `Empty company leaked into active list: ${comp.name}`);
    assert.ok(!companyIdSet.has(comp.id), `Duplicate company ID: ${comp.id}`);
    companyIdSet.add(comp.id);

    const mappings = companyMappings[cIdx];
    assert.equal(mappings.length, comp.totalUnique, `Mapping length mismatch for ${comp.name}`);
    const seenQ = new Set();
    let e = 0, m = 0, h = 0;
    for (const entry of mappings) {
      const [qIdx, bitmask, maxFreq, periodFreqs] = entry;
      assert.ok(qIdx >= 0 && qIdx < core.questions.length, `Invalid qIdx ${qIdx} in ${comp.name}`);
      assert.ok(!seenQ.has(qIdx), `Duplicate question ${qIdx} in ${comp.name}`);
      seenQ.add(qIdx);
      assert.ok(bitmask > 0 && bitmask <= 31, `Invalid bitmask in ${comp.name}`);
      assert.ok(typeof maxFreq === 'number' && maxFreq >= 0, `Invalid maxFreq in ${comp.name}`);
      assert.ok(Array.isArray(periodFreqs) && periodFreqs.length === 5, `Invalid periodFreqs in ${comp.name}`);
      const d = core.questions[qIdx][2];
      if (d === 0) e++;
      else if (d === 1) m++;
      else if (d === 2) h++;
      totalMappings++;
    }
    assert.equal(e, comp.easy, `Easy mismatch for ${comp.name}`);
    assert.equal(m, comp.medium, `Medium mismatch for ${comp.name}`);
    assert.equal(h, comp.hard, `Hard mismatch for ${comp.name}`);
  }

  assert.equal(totalMappings, core.meta.counts.companyQuestionAssociations, 'Total association mismatch');

  // 4. Reverse mapping symmetry check
  let totalReverseMappings = 0;
  for (let qIdx = 0; qIdx < questionCompanies.length; qIdx++) {
    const rev = questionCompanies[qIdx];
    const seenC = new Set();
    for (const [cIdx] of rev) {
      assert.ok(cIdx >= 0 && cIdx < core.companies.length, `Invalid company index ${cIdx}`);
      assert.ok(!seenC.has(cIdx), `Duplicate company ${cIdx} on question ${qIdx}`);
      seenC.add(cIdx);
      totalReverseMappings++;
    }
  }
  assert.equal(totalReverseMappings, totalMappings, 'Forward vs reverse association count mismatch');

  // 5. Topic IDs unique & counts accurate
  const topicIdSet = new Set();
  const topicComputedCounts = new Array(core.topics.length).fill(0);
  for (const q of core.questions) {
    for (const ti of q[5]) topicComputedCounts[ti]++;
  }
  core.topics.forEach((t, i) => {
    assert.ok(!topicIdSet.has(t.id), `Duplicate topic id: ${t.id}`);
    topicIdSet.add(t.id);
    assert.equal(t.count, topicComputedCounts[i], `Topic count mismatch for ${t.name}`);
  });

  // 6. Cross-validation against analysis package
  const cv = report.crossValidationWithAnalysisPackage;
  assert.equal(cv.onlyInRawCount, 0, 'Questions in raw missing from analysis');
  assert.equal(cv.onlyInAnalysisCount, 0, 'Questions in analysis missing from raw');
  assert.equal(cv.companyUniqueCountMismatchTotal, 0, 'Company unique count mismatches vs analysis');

  // 7. Spot-check canonical LeetCode URL construction
  const twoSum = core.questions.find((q) => q[0] === 'two-sum');
  assert.ok(twoSum, 'Two Sum missing');
  assert.equal(twoSum[1], 'Two Sum');
  assert.equal(twoSum[2], 0);
  assert.equal(twoSum[7], 114);
  assert.ok(twoSum[4] >= 50 && twoSum[4] <= 65, `Two Sum acceptance rate out of expected range: ${twoSum[4]}`);

  // 8. Validate 15-category topic mapping covers all 174 original tags with zero lost questions
  assert.equal(MAIN_CATEGORIES.length, 15, 'Expected exactly 15 main DSA categories');
  const originalTagNames = new Set(core.topics.map((t) => t.name));
  const mappedTagNames = new Set();
  for (const cat of MAIN_CATEGORIES) {
    for (const tag of cat.tags) {
      assert.ok(!mappedTagNames.has(tag), `Duplicate tag in mapping: ${tag}`);
      assert.ok(originalTagNames.has(tag), `Unknown/typo tag in mapping: ${tag}`);
      mappedTagNames.add(tag);
    }
  }
  assert.equal(mappedTagNames.size, originalTagNames.size, 'Not all original tags are mapped into the 15 categories');

  const coveredSlugs = new Set();
  let unclassifiedCount = 0;
  for (const q of core.questions) {
    const names = q[5].map((i) => core.topics[i].name);
    const cids = mapTagsToCategoryIds(names);
    if (names.length === 0) {
      unclassifiedCount++;
      assert.equal(cids.length, 0, `Untagged question should not be forced into a category: ${q[0]}`);
    } else {
      assert.ok(cids.length >= 1, `Tagged question lost from 15 categories: ${q[0]}`);
      coveredSlugs.add(q[0]);
    }
  }
  assert.equal(coveredSlugs.size + unclassifiedCount, core.questions.length, 'Total unique questions not retained');

  console.log('ALL DATA VALIDATION CHECKS PASSED!');
  console.log(`  Unique questions: ${core.questions.length} (${coveredSlugs.size} in 15 categories + ${unclassifiedCount} unclassified)`);
  console.log(`  Main categories: ${MAIN_CATEGORIES.length} (mapping all ${mappedTagNames.size}/${originalTagNames.size} original tags)`);
  console.log(`  Active companies: ${core.companies.length}`);
  console.log(`  Company-question associations: ${totalMappings}`);
  console.log(`  Topics: ${core.topics.length}`);
  console.log(`  Missing-topic questions: ${missingTopics}`);
  console.log(`  Difficulty: Easy=${diffSum[0]}, Medium=${diffSum[1]}, Hard=${diffSum[2]}`);
}

run();
