import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSectionPreview,
  chunkIntoParagraphs,
  parseReadableBlocks,
  parseWorkedStepDetail,
  splitSentencesSafe,
} from './readableProse';

test('splitSentencesSafe preserves quotes and parentheses without breaking mid-quote', () => {
  const text = '戴明反复强调：“没有操作定义的形容词毫无意义。”下一句才开始解释。';
  const sentences = splitSentencesSafe(text);
  assert.equal(sentences.length, 2);
  assert.equal(sentences[0], '戴明反复强调：“没有操作定义的形容词毫无意义。”');
  assert.equal(sentences[1], '下一句才开始解释。');
});

test('chunkIntoParagraphs breaks long walls of text into breathable mobile paragraphs', () => {
  const longText =
    '计算机科学有一句铁律：“垃圾进，垃圾出。”在六西格玛实战中，最昂贵的弯路往往发生在测量阶段。团队热火朝天测了一个月数据，一放进软件却发现白班用千分尺、夜班用卡尺。结果无论后续模型多高级，得出的结论全都是错的。操作定义与抽样计划就是确保数据干净的施工规范。';
  const chunks = chunkIntoParagraphs(longText, 90);
  assert.ok(chunks.length >= 2, 'Expected long paragraph to split into at least 2 chunks');
  for (const chunk of chunks) {
    assert.ok(chunk.length > 0);
  }
});

test('parseReadableBlocks extracts circled-numeral lists with bold lead-in titles', () => {
  const text =
    '抽样的最高目标是让小样本忠实反映大总体：① 简单随机抽样：总体均匀时人人机会均等；② 分层随机抽样（Stratified）：按层比例抽样；③ 系统抽样：等距抽取省力但防周期共振。';
  const blocks = parseReadableBlocks(text);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'numbered_list');
  if (blocks[1].type === 'numbered_list') {
    assert.equal(blocks[1].items.length, 3);
    assert.equal(blocks[1].items[0].ordinal, '01');
    assert.equal(blocks[1].items[0].title, '简单随机抽样');
    assert.equal(blocks[1].items[1].title, '分层随机抽样（Stratified）');
    assert.equal(blocks[1].items[2].ordinal, '03');
  }
});

test('parseWorkedStepDetail decomposes MSA Gage R&R step calculations into clean equation lines', () => {
  const step1 =
    'VarComp(GRR) = 0.0011 + 0.0031 = 0.0042；VarComp(Total) = 0.0042 + 0.0641 = 0.0683。可见 %Contribution(GRR) = 0.0042 / 0.0683 = 6.15%，%Contribution(Part) = 93.85%（两者之和严格 = 100%）。';
  const lines1 = parseWorkedStepDetail(step1);
  assert.equal(lines1.length, 4);
  assert.equal(lines1[0].kind, 'equation');
  assert.equal(lines1[0].exprResult, '0.0042');
  assert.equal(lines1[1].exprResult, '0.0683');
  assert.equal(lines1[2].exprResult, '6.15%');
  assert.equal(lines1[3].exprResult, '93.85%');
  assert.equal(lines1[3].note, '两者之和严格 = 100%');

  const step2 =
    'σ_GRR = √0.0042 = 0.06481，σ_Total = √0.0683 = 0.26134。%StudyVar(GRR) = (0.06481 / 0.26134) × 100% = 24.80%（处于 10%–30% 临界区）；%Tolerance = (6 × 0.06481) / 2.00 = 19.44%。';
  const lines2 = parseWorkedStepDetail(step2);
  assert.equal(lines2.length, 4);
  assert.equal(lines2[0].exprResult, '0.06481');
  assert.equal(lines2[1].exprResult, '0.26134');
  assert.equal(lines2[2].exprResult, '24.80%');
  assert.equal(lines2[2].note, '处于 10%–30% 临界区');
  assert.equal(lines2[3].exprResult, '19.44%');
});

test('buildSectionPreview returns a concise teaser string', () => {
  const preview = buildSectionPreview(
    '如果不理解概率分布，统计学在人眼里就只是一堆神秘莫测的查表公式。其实每一种概率分布背后都对应着物理机制。',
    45,
  );
  assert.ok(preview.length <= 60);
  assert.ok(preview.startsWith('如果不理解概率分布'));
});
