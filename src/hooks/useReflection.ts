import { useState, useEffect, useCallback } from 'react';
import { DbInstance } from '../db/client';
import {
  createReflection,
  getReflectionByDate,
  getTodaysMoments,
} from '../db/queries/reflections';
import {
  OPEN_PROMPTS,
  SCALE_QUESTION,
  CHOICE_QUESTIONS,
  ChoiceQuestion,
} from '../data/reflection-prompts';
import { SelectMoment, SelectReflection } from '../db/schema';
import { useSync } from './useSync';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ReflectionStep = 0 | 1 | 2 | 3; // 0=open, 1=scale, 2=choice, 3=done

export interface ReflectionAnswers {
  q1Open: string;
  q2Scale: number | null;
  q3Choice: string | null;
}

export interface UseReflectionResult {
  step: ReflectionStep;
  answers: ReflectionAnswers;
  todaysMoments: SelectMoment[];
  loading: boolean;
  saving: boolean;
  alreadyReflected: boolean;
  existingReflection: SelectReflection | undefined;
  openPrompt: string;
  scaleQuestion: typeof SCALE_QUESTION;
  choiceQuestion: ChoiceQuestion;
  setAnswer: (step: ReflectionStep, value: string | number | null) => void;
  next: () => void;
  back: () => void;
  save: () => Promise<void>;
  skip: () => void;
  reset: () => void;
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Simple date-based seed for deterministic prompt selection.
 * Converts YYYY-MM-DD to a numeric seed so the same question appears
 * all day if the user opens the reflection multiple times.
 */
function dateSeed(dateStr: string): number {
  return dateStr
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useReflection(db: DbInstance): UseReflectionResult {
  const today = getTodayDateString();
  const seed = dateSeed(today);
  const { syncEnabled } = useSync();

  // Date-seeded prompt selection — same prompts all day
  const openPrompt = OPEN_PROMPTS[seed % OPEN_PROMPTS.length];
  const choiceQuestion = CHOICE_QUESTIONS[seed % CHOICE_QUESTIONS.length];

  const [step, setStep] = useState<ReflectionStep>(0);
  const [answers, setAnswers] = useState<ReflectionAnswers>({
    q1Open: '',
    q2Scale: null,
    q3Choice: null,
  });
  const [todaysMoments, setTodaysMoments] = useState<SelectMoment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alreadyReflected, setAlreadyReflected] = useState(false);
  const [existingReflection, setExistingReflection] = useState<SelectReflection | undefined>(undefined);

  // Load today's moments and check for existing reflection on mount
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const [moments, existing] = await Promise.all([
          getTodaysMoments(db),
          getReflectionByDate(db, today),
        ]);

        if (!cancelled) {
          setTodaysMoments(moments);
          setExistingReflection(existing);
          setAlreadyReflected(!!existing);

          // Pre-fill answers if editing existing reflection
          if (existing) {
            setAnswers({
              q1Open: existing.q1Open ?? '',
              q2Scale: existing.q2Scale ?? null,
              q3Choice: existing.q3Choice ?? null,
            });
          }
        }
      } catch (err) {
        console.warn('[useReflection] load error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [db, today]);

  const setAnswer = useCallback((answerStep: ReflectionStep, value: string | number | null) => {
    setAnswers((prev) => {
      switch (answerStep) {
        case 0:
          return { ...prev, q1Open: value as string };
        case 1:
          return { ...prev, q2Scale: value as number | null };
        case 2:
          return { ...prev, q3Choice: value as string | null };
        default:
          return prev;
      }
    });
  }, []);

  const next = useCallback(() => {
    setStep((prev) => {
      if (prev < 3) return (prev + 1) as ReflectionStep;
      return prev;
    });
  }, []);

  const back = useCallback(() => {
    setStep((prev) => {
      if (prev > 0) return (prev - 1) as ReflectionStep;
      return prev;
    });
  }, []);

  const save = useCallback(async () => {
    try {
      setSaving(true);
      const created = await createReflection(
        db,
        {
          date: today,
          q1Open: answers.q1Open.trim() || undefined,
          q2Scale: answers.q2Scale ?? undefined,
          q3Choice: answers.q3Choice ?? undefined,
        },
        syncEnabled
      );
      console.log('[useReflection] Saved reflection:', created?.id);
      setAlreadyReflected(true);
      setExistingReflection(created);
      setStep(3);
    } catch (err) {
      console.warn('[useReflection] save error:', err);
    } finally {
      setSaving(false);
    }
  }, [db, today, answers, syncEnabled]);

  // skip — close without saving, no penalty
  const skip = useCallback(() => {
    // No-op: the caller (modal) handles closing.
    // This exists as a named action so the UI can call it explicitly,
    // making it clear no penalty or side-effect occurs.
    console.log('[useReflection] Reflection skipped — no action taken');
  }, []);

  const reset = useCallback(() => {
    setStep(0);
    setAnswers({ q1Open: '', q2Scale: null, q3Choice: null });
  }, []);

  return {
    step,
    answers,
    todaysMoments,
    loading,
    saving,
    alreadyReflected,
    existingReflection,
    openPrompt,
    scaleQuestion: SCALE_QUESTION,
    choiceQuestion,
    setAnswer,
    next,
    back,
    save,
    skip,
    reset,
  };
}
