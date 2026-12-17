import { SYLLABUS_PART_1 } from './syllabusPart1';
import { SYLLABUS_PART_2 } from './syllabusPart2';
import type { KnowledgeUnit } from '../types';

export const SYLLABUS_TOPICS: KnowledgeUnit[] = [...SYLLABUS_PART_1, ...SYLLABUS_PART_2];

export const TOPIC_MAP: Record<string, KnowledgeUnit> = Object.fromEntries(
  SYLLABUS_TOPICS.map((t) => [t.id, t]),
);
