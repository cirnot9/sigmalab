import { BLACK_BELT_QUESTIONS } from './questionsBlack';
import { BLACK_BELT_PACK_2A } from './questionsBlackPack2a';
import { BLACK_BELT_PACK_2B } from './questionsBlackPack2b';
import { EXTRA_CAQ_QUESTIONS } from './questionsExtra';
import { GREEN_BELT_QUESTIONS } from './questionsGreen';
import { GREEN_BELT_PACK_2A } from './questionsGreenPack2a';
import { GREEN_BELT_PACK_2B } from './questionsGreenPack2b';
import { MINITAB_MULTI_PACK } from './questionsMinitabMulti';
import type { ExamQuestion } from '../types';

export const QUESTION_BANK: ExamQuestion[] = [
  ...GREEN_BELT_QUESTIONS,
  ...GREEN_BELT_PACK_2A,
  ...GREEN_BELT_PACK_2B,
  ...BLACK_BELT_QUESTIONS,
  ...BLACK_BELT_PACK_2A,
  ...BLACK_BELT_PACK_2B,
  ...MINITAB_MULTI_PACK,
  ...EXTRA_CAQ_QUESTIONS,
];

export const QUESTION_MAP: Record<string, ExamQuestion> = Object.fromEntries(
  QUESTION_BANK.map((q) => [q.id, q]),
);

export const QUESTIONS_BY_TOPIC: Record<string, ExamQuestion[]> = QUESTION_BANK.reduce(
  (acc, q) => {
    if (!acc[q.topicId]) acc[q.topicId] = [];
    acc[q.topicId].push(q);
    return acc;
  },
  {} as Record<string, ExamQuestion[]>,
);
