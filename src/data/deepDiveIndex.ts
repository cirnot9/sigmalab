import type { TopicDeepDive } from '../types';
import { DEEP_DIVE_PART_1 } from './deepDivePart1';
import { DEEP_DIVE_PART_2 } from './deepDivePart2';
import { DEEP_DIVE_PART_3 } from './deepDivePart3';
import { DEEP_DIVE_PART_4 } from './deepDivePart4';
import { DEEP_DIVE_PART_5 } from './deepDivePart5';

export const TOPIC_DEEP_DIVES: Record<string, TopicDeepDive> = {
  ...DEEP_DIVE_PART_1,
  ...DEEP_DIVE_PART_2,
  ...DEEP_DIVE_PART_3,
  ...DEEP_DIVE_PART_4,
  ...DEEP_DIVE_PART_5,
};

export function getTopicDeepDive(topicId: string): TopicDeepDive | undefined {
  return TOPIC_DEEP_DIVES[topicId];
}

/** Estimate calm, focused reading minutes (Chinese ~320 chars/min including formulas & tables) */
export function estimateReadingMinutes(deepDive?: TopicDeepDive): number {
  if (!deepDive) return 3;
  const totalChars =
    deepDive.originStory.length +
    deepDive.principles.reduce((s, p) => s + p.heading.length + p.body.length, 0) +
    deepDive.ahaInsight.headline.length +
    deepDive.ahaInsight.explanation.length +
    deepDive.workedExample.title.length +
    deepDive.workedExample.scenario.length +
    deepDive.workedExample.steps.reduce((s, st) => s + st.step.length + st.detail.length, 0) +
    deepDive.workedExample.conclusion.length +
    deepDive.connections.upstream.length +
    deepDive.connections.downstream.length +
    (deepDive.connections.contrast?.length ?? 0);

  return Math.max(4, Math.min(12, Math.round(totalChars / 320) + 1));
}
