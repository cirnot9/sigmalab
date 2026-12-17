import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyMistakeAttempt,
  computeDmaicRadar,
  generateExamPaper,
  getPrioritizedMistakes,
  gradeExamSubmission,
  isExactAnswerMatch,
  parseImportedState,
  projectCatalog,
} from './learning';
import type { ExamQuestion, KnowledgeUnit } from '../types';

const sampleTopics: KnowledgeUnit[] = [
  {
    id: 't_d1',
    chapterId: 4,
    chapterTitle: '界定阶段',
    gbChapterId: 3,
    gbSection: '3.1',
    bbChapterId: 4,
    bbSection: '4.3',
    title: 'SIPOC 模型',
    phase: 'Define',
    belts: ['white_yellow', 'green', 'black'],
    cognitive: '应用',
    essence: '高层流程界定',
    formulas: ['Y = f(X)'],
    decisionCriteria: { caption: '标准', headers: ['项', '值'], rows: [['范围', '宏观']] },
    caseStudy: {
      industry: '制造',
      title: '产线界定',
      context: '背景',
      metricBefore: '80%',
      metricAfter: '95%',
    },
    examTraps: ['陷阱'],
  },
  {
    id: 't_m1',
    chapterId: 5,
    chapterTitle: '测量阶段',
    bbChapterId: 5,
    bbSection: '5.5',
    title: '非正态过程能力 Box-Cox',
    phase: 'Measure',
    belts: ['black'],
    cognitive: '分析',
    essence: '非正态数据转换',
    formulas: ['Y_t = (Y^λ - 1)/λ'],
    decisionCriteria: { caption: '标准', headers: ['项', '值'], rows: [['AD检验', 'p>0.05']] },
    caseStudy: {
      industry: '半导体',
      title: '偏态良率',
      context: '背景',
      metricBefore: 'Ppk 0.8',
      metricAfter: 'Ppk 1.4',
    },
    examTraps: ['陷阱'],
  },
];

const sampleBank: ExamQuestion[] = [
  {
    id: 'q1',
    certification: 'green',
    chapterId: 5,
    phase: 'Measure',
    type: 'single',
    stem: '单选测试',
    options: [
      { key: 'A', text: '1' },
      { key: 'B', text: '2' },
    ],
    correctAnswers: ['A'],
    explanation: '解析',
    topicId: 't_m1',
    points: 5,
  },
  {
    id: 'q2',
    certification: 'green',
    chapterId: 4,
    phase: 'Define',
    type: 'multiple',
    stem: '多选测试',
    options: [
      { key: 'A', text: '1' },
      { key: 'B', text: '2' },
      { key: 'C', text: '3' },
    ],
    correctAnswers: ['A', 'C'],
    explanation: '解析',
    topicId: 't_d1',
    points: 5,
  },
];

test('projectCatalog maps single-source units cleanly into unified, GB handbook, and BB redbook', () => {
  const unified = projectCatalog(sampleTopics, 'unified', 'all', ['t_d1']);
  assert.equal(unified.length, 2);
  assert.equal(unified[0].id, 4);
  assert.equal(unified[0].masteredCount, 1);

  const gb = projectCatalog(sampleTopics, 'gb_handbook', 'all', ['t_d1']);
  // Only topic with gbChapterId=3 appears in GB handbook view
  assert.equal(gb.length, 1);
  assert.equal(gb[0].id, 3);
});

test('CAQ grading enforces strict exact-match rule on multiple choice (partial selection = 0)', () => {
  assert.equal(isExactAnswerMatch(['A', 'C'], ['C', 'A']), true);
  assert.equal(isExactAnswerMatch(['A'], ['A', 'C']), false);
  assert.equal(isExactAnswerMatch(['A', 'B', 'C'], ['A', 'C']), false);

  const paper = generateExamPaper(sampleBank, 'mock_green');
  assert.equal(paper.totalPoints, 100);
  assert.equal(paper.passingScore, 60);

  const graded = gradeExamSubmission({
    questions: paper.questions,
    answers: {
      q1: ['A'], // correct (50 pts scaled)
      q2: ['A'], // partial multiple-choice => 0 pts
    },
    mode: 'mock_green',
    label: paper.label,
    passingScore: 60,
    durationSec: 120,
  });

  assert.equal(graded.record.score, 50);
  assert.equal(graded.record.passed, false);
  assert.deepEqual(graded.wrongQuestionIds, ['q2']);
});

test('mistake mastery state machine transitions active -> reviewing -> mastered and regresses on error', () => {
  const e1 = applyMistakeAttempt(undefined, 'q2', false, '2026-12-01T00:00:00Z');
  assert.equal(e1?.status, 'active');
  assert.equal(e1?.wrongCount, 1);
  assert.equal(e1?.consecutiveCorrect, 0);

  const e2 = applyMistakeAttempt(e1, 'q2', true, '2026-12-02T00:00:00Z');
  assert.equal(e2?.status, 'reviewing');
  assert.equal(e2?.consecutiveCorrect, 1);

  const e3 = applyMistakeAttempt(e2, 'q2', true, '2026-12-03T00:00:00Z');
  assert.equal(e3?.status, 'mastered');
  assert.equal(e3?.consecutiveCorrect, 2);

  // Regression on subsequent error
  const e4 = applyMistakeAttempt(e3, 'q2', false, '2026-12-04T00:00:00Z');
  assert.equal(e4?.status, 'active');
  assert.equal(e4?.wrongCount, 2);
  assert.equal(e4?.consecutiveCorrect, 0);

  const ordered = getPrioritizedMistakes({ q2: e4!, q1: e3! }, Date.parse('2026-12-10T00:00:00Z'));
  assert.equal(ordered[0].questionId, 'q2');
});

test('DMAIC radar and state import validation work deterministically', () => {
  const radar = computeDmaicRadar(sampleTopics, ['t_d1'], []);
  assert.equal(radar.Define, 100);
  assert.equal(radar.Measure, 0);

  assert.equal(parseImportedState('not-json', 't_d1'), null);
  const valid = parseImportedState(
    JSON.stringify({ masteredTopicIds: ['t_d1'], examHistory: [], mistakes: {} }),
    't_d1',
  );
  assert.ok(valid);
  assert.deepEqual(valid.masteredTopicIds, ['t_d1']);
});

test('canonical syllabus & 101-question CAQ bank invariants hold (10 chapters, all topics covered, 100/120 exact pts)', async () => {
  const { SYLLABUS_TOPICS, TOPIC_MAP } = await import('../data/syllabus');
  const { QUESTION_BANK, QUESTION_MAP, QUESTIONS_BY_TOPIC } = await import('../data/questions');
  const { computeReadinessIndex, createInitialLearnerState, exportMistakesMarkdown } = await import(
    './learning'
  );

  assert.ok(QUESTION_BANK.length >= 100, `Expected >=100 questions, got ${QUESTION_BANK.length}`);

  // All 10 unified chapters present in syllabus & questions
  for (let ch = 1; ch <= 10; ch += 1) {
    assert.ok(
      SYLLABUS_TOPICS.some((t) => t.chapterId === ch),
      `Missing syllabus topics for chapter ${ch}`,
    );
    assert.ok(
      QUESTION_BANK.some((q) => q.chapterId === ch),
      `Missing exam questions for chapter ${ch}`,
    );
  }

  // Every syllabus topic has at least 1 linked CAQ question for Micro-Quiz
  for (const t of SYLLABUS_TOPICS) {
    assert.ok(
      (QUESTIONS_BY_TOPIC[t.id]?.length ?? 0) >= 1,
      `Topic ${t.id} (${t.title}) has no linked CAQ questions`,
    );
  }

  // All 8 Green Belt Handbook chapters present in gb_handbook projection
  const gbProj = projectCatalog(SYLLABUS_TOPICS, 'gb_handbook', 'all', []);
  assert.equal(gbProj.length, 8);

  // All 10 Black Belt Redbook chapters present in bb_redbook projection
  const bbProj = projectCatalog(SYLLABUS_TOPICS, 'bb_redbook', 'all', []);
  assert.equal(bbProj.length, 10);

  // Referential integrity: unique question IDs and valid topicIds
  const seenIds = new Set<string>();
  for (const q of QUESTION_BANK) {
    assert.ok(!seenIds.has(q.id), `Duplicate question ID ${q.id}`);
    seenIds.add(q.id);
    assert.ok(TOPIC_MAP[q.topicId], `Broken topicId ${q.topicId} on question ${q.id}`);
    assert.ok(q.correctAnswers.length >= 1);
  }

  // Exact CAQ point totals even with expanded 101-question bank
  const gbPaper = generateExamPaper(QUESTION_BANK, 'mock_green');
  assert.equal(gbPaper.totalPoints, 100);
  assert.equal(gbPaper.passingScore, 60);

  const bbPaper = generateExamPaper(QUESTION_BANK, 'mock_black');
  assert.equal(bbPaper.totalPoints, 120);
  assert.equal(bbPaper.passingScore, 80);

  // New specialized drill modes
  const minitabPaper = generateExamPaper(QUESTION_BANK, 'minitab_drill');
  assert.ok(minitabPaper.questions.length >= 6);
  assert.ok(minitabPaper.questions.every((q) => Boolean(q.dataTable)));

  const multiPaper = generateExamPaper(QUESTION_BANK, 'multi_drill');
  assert.ok(multiPaper.questions.length >= 15);
  assert.ok(multiPaper.questions.every((q) => q.type === 'multiple'));

  const weakPaper = generateExamPaper(QUESTION_BANK, 'weak_drill');
  assert.equal(weakPaper.questions.length, 18);

  // Readiness Index deterministic bounds
  const freshState = createInitialLearnerState(SYLLABUS_TOPICS[0].id);
  const r0 = computeReadinessIndex(SYLLABUS_TOPICS, freshState);
  assert.equal(r0.overallPct, 0);

  // Markdown export includes question stem and explanation
  const firstQ = QUESTION_BANK[0];
  const mistakeEntry = applyMistakeAttempt(undefined, firstQ.id, false)!;
  const md = exportMistakesMarkdown([mistakeEntry], QUESTION_MAP, TOPIC_MAP);
  assert.ok(md.includes(firstQ.stem));
  assert.ok(md.includes(firstQ.explanation));

  // DMAIC Capstone Projects referential integrity & state persistence
  const { CAPSTONE_PROJECTS } = await import('../data/capstoneCases');
  assert.equal(CAPSTONE_PROJECTS.length, 2);
  for (const proj of CAPSTONE_PROJECTS) {
    assert.equal(proj.gates.length, 5);
    for (const g of proj.gates) {
      assert.ok(TOPIC_MAP[g.linkedTopicId], `Broken topicId ${g.linkedTopicId} on gate ${g.id}`);
      assert.ok(
        g.options.some((o) => o.key === g.correctKey),
        `Invalid correctKey ${g.correctKey} on gate ${g.id}`,
      );
    }
  }

  const importedWithCases = parseImportedState(
    JSON.stringify({
      masteredTopicIds: ['ch1_philosophy'],
      completedLabIds: ['anova_regression', 'capability'],
      completedCaseGates: { ev_battery_coating: ['ev_d', 'ev_m'] },
      examHistory: [],
      mistakes: {},
    }),
    SYLLABUS_TOPICS[0].id,
  );
  assert.ok(importedWithCases);
  assert.deepEqual(importedWithCases.completedCaseGates.ev_battery_coating, ['ev_d', 'ev_m']);
  assert.ok(importedWithCases.completedLabIds.includes('anova_regression'));
});

test('pre-launch zero-defect invariants: fair Hamilton exam weights, all deep-link presets, local date keys, and prototype-pollution hardening', async () => {
  const { SYLLABUS_TOPICS } = await import('../data/syllabus');
  const { QUESTION_BANK } = await import('../data/questions');
  const { CAPSTONE_PROJECTS } = await import('../data/capstoneCases');
  const { CAPABILITY_PRESETS, SPC_PRESETS, TTEST_PRESETS, DOE_PRESETS } = await import(
    '../data/labPresets'
  );
  const { formatLocalDateKey } = await import('./learning');

  // 1. Exact & uniform Hamilton exam scoring (no 12-pt tail bug or 129-pt overflow)
  for (let run = 0; run < 15; run += 1) {
    const gb = generateExamPaper(QUESTION_BANK, 'mock_green');
    assert.equal(
      gb.questions.reduce((s, q) => s + q.points, 0),
      100,
    );
    assert.equal(gb.totalPoints, 100);
    assert.ok(gb.questions.every((q) => q.points >= 1 && q.points <= 4));

    const bb = generateExamPaper(QUESTION_BANK, 'mock_black');
    assert.equal(
      bb.questions.reduce((s, q) => s + q.points, 0),
      120,
    );
    assert.equal(bb.totalPoints, 120);
    assert.ok(bb.questions.every((q) => q.points >= 1 && q.points <= 4));
  }

  // 2. Every question in QUESTION_BANK has clean options, matching table widths, and valid answer counts
  const seenStems = new Set<string>();
  for (const q of QUESTION_BANK) {
    assert.ok(!seenStems.has(q.stem), `Duplicate stem on ${q.id}`);
    seenStems.add(q.stem);
    if (q.type === 'single') {
      assert.equal(q.correctAnswers.length, 1, `Single question ${q.id} must have 1 answer`);
    } else {
      assert.ok(q.correctAnswers.length >= 2, `Multiple question ${q.id} must have >=2 answers`);
    }
    const keys = new Set(q.options.map((o) => o.key));
    assert.equal(keys.size, q.options.length, `Duplicate option keys on ${q.id}`);
    for (const ans of q.correctAnswers) {
      assert.ok(keys.has(ans), `Answer ${ans} missing from options on ${q.id}`);
    }
    if (q.dataTable) {
      for (const row of q.dataTable.rows) {
        assert.equal(row.length, q.dataTable.headers.length, `Column mismatch on ${q.id}`);
      }
    }
  }

  // 3. Every syllabus topic and capstone gate linkedLab.presetId resolves to a real registered preset/sub-mode
  const validPresetsByLab: Record<string, Set<string>> = {
    capability: new Set(CAPABILITY_PRESETS.map((p) => p.id)),
    spc: new Set(SPC_PRESETS.map((p) => p.id)),
    hypothesis_doe: new Set([
      'ttest',
      'power',
      'doe',
      ...TTEST_PRESETS.map((p) => p.id),
      ...DOE_PRESETS.map((p) => p.id),
    ]),
    anova_regression: new Set(['anova', 'regression', 'wizard']),
    msa: new Set(['gage_rr', 'kappa', 'grr_pass', 'grr_av_fail', 'grr_ev_marginal']),
    lean_toolkit: new Set(['dpmo', 'rty', 'oee', 'littles_law', 'oee_little']),
    fmea_fishbone: new Set(['ev_brake', 'fmea_default']),
  };

  for (const t of SYLLABUS_TOPICS) {
    if (t.linkedLab?.presetId) {
      const allowed = validPresetsByLab[t.linkedLab.labId];
      assert.ok(
        allowed?.has(t.linkedLab.presetId),
        `Invalid presetId ${t.linkedLab.presetId} for lab ${t.linkedLab.labId} on topic ${t.id}`,
      );
    }
  }
  for (const proj of CAPSTONE_PROJECTS) {
    for (const g of proj.gates) {
      if (g.linkedLab?.presetId) {
        const allowed = validPresetsByLab[g.linkedLab.labId];
        assert.ok(
          allowed?.has(g.linkedLab.presetId),
          `Invalid presetId ${g.linkedLab.presetId} for lab ${g.linkedLab.labId} on gate ${g.id}`,
        );
      }
    }
  }

  // 4. Local date key format
  const dk = formatLocalDateKey(new Date(2026, 0, 5));
  assert.equal(dk, '2026-01-05');

  // 5. Security hardening of parseImportedState (oversized payload, prototype pollution, malformed entries)
  assert.equal(parseImportedState('x'.repeat(2 * 1024 * 1024 + 5), 'ch1_philosophy'), null);
  const polluted = parseImportedState(
    '{"masteredTopicIds":[],"examHistory":[],"__proto__":{"polluted":true},"topicNotes":{"__proto__":"bad","ch1_philosophy":"ok"},"activityLog":{"constructor":99,"2026-01-05":3},"mistakes":{"__proto__":{"questionId":"x","wrongCount":1,"consecutiveCorrect":0,"lastWrongAt":"","status":"active","note":""}}}',
    'ch1_philosophy',
  );
  assert.ok(polluted);
  assert.equal(Object.prototype.hasOwnProperty.call(polluted.topicNotes, '__proto__'), false);
  assert.equal(polluted.topicNotes.ch1_philosophy, 'ok');
  assert.equal(Object.prototype.hasOwnProperty.call(polluted.activityLog, 'constructor'), false);
  assert.equal(polluted.activityLog['2026-01-05'], 3);
  assert.equal(Object.keys(polluted.mistakes).length, 0);
});

test('all 39 syllabus topics have publication-grade deep-dive monographs with complete structure', async () => {
  const { SYLLABUS_TOPICS } = await import('../data/syllabus');
  const { TOPIC_DEEP_DIVES, estimateReadingMinutes } = await import('../data/deepDiveIndex');

  assert.equal(SYLLABUS_TOPICS.length, 39);
  assert.equal(Object.keys(TOPIC_DEEP_DIVES).length, 39);

  for (const topic of SYLLABUS_TOPICS) {
    const dd = TOPIC_DEEP_DIVES[topic.id];
    assert.ok(dd, `Missing TopicDeepDive for topic ${topic.id}`);
    assert.ok(dd.originStory.length >= 120, `originStory too short on ${topic.id}`);
    assert.ok(dd.principles.length >= 3, `Expected >=3 principles on ${topic.id}`);
    for (const p of dd.principles) {
      assert.ok(p.heading.length >= 8 && p.body.length >= 90, `Thin principle on ${topic.id}`);
    }
    assert.ok(dd.ahaInsight.headline.length >= 10 && dd.ahaInsight.explanation.length >= 40);
    assert.ok(dd.workedExample.steps.length >= 3, `Expected >=3 worked steps on ${topic.id}`);
    assert.ok(dd.workedExample.conclusion.length >= 20);
    assert.ok(dd.connections.upstream.length >= 10 && dd.connections.downstream.length >= 10);

    const mins = estimateReadingMinutes(dd);
    assert.ok(mins >= 4 && mins <= 12, `Unexpected reading minutes ${mins} on ${topic.id}`);
  }
});

test('onboardingCompleted defaults false, persists explicitly, and auto-completes legacy progress backups', async () => {
  const { createInitialLearnerState } = await import('./learning');

  const fresh = createInitialLearnerState('ch1_philosophy');
  assert.equal(fresh.onboardingCompleted, false);

  const explicitTrue = parseImportedState(
    JSON.stringify({ onboardingCompleted: true, masteredTopicIds: [], examHistory: [], mistakes: {} }),
    'ch1_philosophy',
  );
  assert.ok(explicitTrue);
  assert.equal(explicitTrue.onboardingCompleted, true);

  const explicitFalse = parseImportedState(
    JSON.stringify({ onboardingCompleted: false, masteredTopicIds: ['ch1_philosophy'], examHistory: [], mistakes: {} }),
    'ch1_philosophy',
  );
  assert.ok(explicitFalse);
  assert.equal(explicitFalse.onboardingCompleted, false);

  const legacyWithProgress = parseImportedState(
    JSON.stringify({ masteredTopicIds: ['ch1_philosophy'], examHistory: [], mistakes: {} }),
    'ch1_philosophy',
  );
  assert.ok(legacyWithProgress);
  assert.equal(legacyWithProgress.onboardingCompleted, true);

  const legacyEmpty = parseImportedState(
    JSON.stringify({ masteredTopicIds: [], examHistory: [], mistakes: {} }),
    'ch1_philosophy',
  );
  assert.ok(legacyEmpty);
  assert.equal(legacyEmpty.onboardingCompleted, false);
});






