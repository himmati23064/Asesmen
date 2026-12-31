import {
  Assessment,
  AssessmentAnswer,
  AssessmentAttempt,
  AssessmentQuestion,
  Indicator,
  IndicatorResult,
  Mission,
  MissionAttempt,
  MissionQuestion,
  OptionKey,
  Question,
} from '../types';
import { generateId } from './security';

export interface ScoringBundle {
  attempt: AssessmentAttempt;
  answers: AssessmentAnswer[];
  indicatorResults: IndicatorResult[];
}

/**
 * Automatic scoring strictly matching PRD Section 4:
 * - Item weight: correct = 1, wrong/blank = 0
 * - Domain score N = (R / S) * 100 (Literasi Membaca & Numerasi calculated separately)
 * - Indicator score = (correct on indicator / total items on indicator) * 100
 * - Mastery status compared against indicator.mastery_threshold
 */
export function calculateAssessmentScoring(
  assessment: Assessment,
  assessmentQuestions: AssessmentQuestion[],
  allQuestions: Question[],
  allIndicators: Indicator[],
  userId: string,
  startedAt: string,
  draftAnswers: Record<string, OptionKey>,
  existingAttemptId?: string
): ScoringBundle {
  const attemptId = existingAttemptId || generateId('att');
  const qMap = new Map(allQuestions.map((q) => [q.id, q]));
  const iMap = new Map(allIndicators.map((ind) => [ind.id, ind]));

  const orderedItems = [...assessmentQuestions]
    .filter((aq) => aq.assessment_id === assessment.id)
    .sort((a, b) => a.order_number - b.order_number);

  let totalCorrect = 0;
  let totalCount = 0;
  let litCorrect = 0;
  let litCount = 0;
  let numCorrect = 0;
  let numCount = 0;

  const perIndicator = new Map<string, { correct: number; total: number }>();
  const answers: AssessmentAnswer[] = [];

  for (const aq of orderedItems) {
    const question = qMap.get(aq.question_id);
    if (!question) continue;
    const indicator = iMap.get(question.indicator_id);
    const selected = draftAnswers[question.id] ?? null;
    const isCorrect = selected !== null && selected === question.correct_option;

    answers.push({
      id: generateId('ans'),
      attempt_id: attemptId,
      question_id: question.id,
      selected_option: selected,
      is_correct: isCorrect,
    });

    totalCount += 1;
    if (isCorrect) totalCorrect += 1;

    if (indicator) {
      if (indicator.domain === 'literasi_membaca') {
        litCount += 1;
        if (isCorrect) litCorrect += 1;
      } else {
        numCount += 1;
        if (isCorrect) numCorrect += 1;
      }

      const stat = perIndicator.get(indicator.id) ?? { correct: 0, total: 0 };
      stat.total += 1;
      if (isCorrect) stat.correct += 1;
      perIndicator.set(indicator.id, stat);
    }
  }

  const totalScore = totalCount > 0 ? roundScore((totalCorrect / totalCount) * 100) : 0;
  const literacyScore = litCount > 0 ? roundScore((litCorrect / litCount) * 100) : 0;
  const numeracyScore = numCount > 0 ? roundScore((numCorrect / numCount) * 100) : 0;

  const indicatorResults: IndicatorResult[] = Array.from(perIndicator.entries()).map(
    ([indicatorId, stat]) => {
      const indicator = iMap.get(indicatorId);
      const threshold = indicator?.mastery_threshold ?? 70;
      const score = stat.total > 0 ? roundScore((stat.correct / stat.total) * 100) : 0;
      return {
        id: generateId('ir'),
        attempt_id: attemptId,
        indicator_id: indicatorId,
        correct_count: stat.correct,
        total_count: stat.total,
        score,
        is_mastered: score >= threshold,
      };
    }
  );

  const attempt: AssessmentAttempt = {
    id: attemptId,
    assessment_id: assessment.id,
    user_id: userId,
    started_at: startedAt,
    submitted_at: new Date().toISOString(),
    total_score: totalScore,
    literacy_score: literacyScore,
    numeracy_score: numeracyScore,
    status: 'submitted',
    draft_answers: {},
  };

  return { attempt, answers, indicatorResults };
}

export function roundScore(val: number): number {
  return Math.round(val * 10) / 10;
}

/**
 * Filter missions linked to indicators that have not yet reached mastery threshold
 * on the student's latest submitted diagnostic attempt.
 */
export function getRecommendedMissionsForStudent(
  userId: string,
  assessments: Assessment[],
  attempts: AssessmentAttempt[],
  indicatorResults: IndicatorResult[],
  missions: Mission[]
): { recommended: Mission[]; weakIndicatorIds: string[]; latestAttempt: AssessmentAttempt | null } {
  const diagnosticIds = new Set(
    assessments.filter((a) => a.type === 'diagnostik').map((a) => a.id)
  );
  const submitted = attempts
    .filter((a) => a.user_id === userId && a.status === 'submitted')
    .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));

  const latestDiagnostic =
    submitted.find((a) => diagnosticIds.has(a.assessment_id)) || submitted[0] || null;

  if (!latestDiagnostic) {
    return { recommended: [], weakIndicatorIds: [], latestAttempt: null };
  }

  const results = indicatorResults.filter((r) => r.attempt_id === latestDiagnostic.id);
  const weakIndicatorIds = results.filter((r) => !r.is_mastered).map((r) => r.indicator_id);
  const weakSet = new Set(weakIndicatorIds);

  const recommended = missions
    .filter((m) => m.status === 'published' && weakSet.has(m.indicator_id))
    .sort((a, b) => a.level_order - b.level_order);

  return { recommended, weakIndicatorIds, latestAttempt: latestDiagnostic };
}

/**
 * Uniform cognitive sequence inside every mission:
 * Knowing (pengantar/dasar) -> Applying (penerapan kasus jaringan).
 */
export function getOrderedMissionQuestions(
  missionId: string,
  missionQuestions: MissionQuestion[],
  allQuestions: Question[]
): Array<MissionQuestion & { question: Question }> {
  const qMap = new Map(allQuestions.map((q) => [q.id, q]));
  const levelRank = (lvl: 'knowing' | 'applying') => (lvl === 'knowing' ? 0 : 1);

  return missionQuestions
    .filter((mq) => mq.mission_id === missionId)
    .map((mq) => ({ ...mq, question: qMap.get(mq.question_id) }))
    .filter((item): item is MissionQuestion & { question: Question } => Boolean(item.question))
    .sort((a, b) => {
      const rDiff = levelRank(a.step_level) - levelRank(b.step_level);
      if (rDiff !== 0) return rDiff;
      return a.order_number - b.order_number;
    });
}

export function calculateStudentGamification(
  userId: string,
  missionAttempts: MissionAttempt[],
  totalRecommendedCount: number
): {
  totalPoints: number;
  level: number;
  levelLabel: string;
  nextLevelPoints: number;
  levelProgressPct: number;
  completedMissionsCount: number;
  completionPct: number;
} {
  const userAttempts = missionAttempts.filter((ma) => ma.user_id === userId && ma.status === 'completed');
  const completedUnique = new Set(userAttempts.map((ma) => ma.mission_id));
  const totalPoints = userAttempts.reduce((sum, ma) => sum + ma.points_earned, 0);

  const level = Math.floor(totalPoints / 120) + 1;
  const levelNames = [
    'Pemula Jaringan',
    'Teknisi IP',
    'Analis Tabel Routing',
    'Arsitek Rute',
    'Ahli Routing XI TKJ',
  ];
  const levelLabel = levelNames[Math.min(level - 1, levelNames.length - 1)];
  const currentFloor = (level - 1) * 120;
  const nextLevelPoints = level * 120;
  const levelProgressPct = Math.min(100, Math.round(((totalPoints - currentFloor) / 120) * 100));

  const denominator = Math.max(totalRecommendedCount, completedUnique.size, 1);
  const completionPct =
    totalRecommendedCount === 0 && completedUnique.size === 0
      ? 0
      : Math.min(100, Math.round((completedUnique.size / denominator) * 100));

  return {
    totalPoints,
    level,
    levelLabel,
    nextLevelPoints,
    levelProgressPct,
    completedMissionsCount: completedUnique.size,
    completionPct,
  };
}

/**
 * Compute Hake's N-Gain score between pretest and posttest (for research analysis).
 */
export function calculateNGain(preScore: number | null, postScore: number | null): {
  value: number | null;
  category: string;
} {
  if (preScore === null || postScore === null) {
    return { value: null, category: '-' };
  }
  const denom = 100 - preScore;
  if (denom <= 0) {
    return { value: postScore >= preScore ? 1 : 0, category: postScore >= 100 ? 'Tinggi' : '-' };
  }
  const g = Math.round(((postScore - preScore) / denom) * 100) / 100;
  const category = g > 0.7 ? 'Tinggi' : g >= 0.3 ? 'Sedang' : 'Rendah';
  return { value: g, category };
}

export function getDomainLabel(domain: 'literasi_membaca' | 'numerasi'): string {
  return domain === 'literasi_membaca' ? 'Literasi Membaca' : 'Numerasi';
}

export function getBloomLabel(bloom: 'C1' | 'C2' | 'C3'): string {
  switch (bloom) {
    case 'C1':
      return 'C1 · Mengingat';
    case 'C2':
      return 'C2 · Memahami';
    case 'C3':
      return 'C3 · Menerapkan';
  }
}

export function getDifficultyLabel(diff: 'mudah' | 'sedang' | 'sulit'): string {
  switch (diff) {
    case 'mudah':
      return 'Mudah';
    case 'sedang':
      return 'Sedang';
    case 'sulit':
      return 'Sulit';
  }
}
