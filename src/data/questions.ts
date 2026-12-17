import { BLACK_BELT_QUESTIONS } from './questionsBlack';
import { EXTRA_CAQ_QUESTIONS } from './questionsExtra';
import { GREEN_BELT_QUESTIONS } from './questionsGreen';
import type { ExamQuestion } from '../types';

export const QUESTION_BANK: ExamQuestion[] = [
  ...GREEN_BELT_QUESTIONS,
  ...BLACK_BELT_QUESTIONS,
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

