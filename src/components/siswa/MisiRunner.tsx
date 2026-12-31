import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OptionKey } from '../../types';
import { getOrderedMissionQuestions } from '../../utils/scoring';
import { swalScoreCelebration } from '../../utils/swal';
import { StimulusBlock } from '../StimulusBlock';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function MisiRunner() {
  const {
    db,
    activeMissionId,
    startMissionAttempt,
    recordMissionAnswer,
    completeMissionAttempt,
    navigateSiswa,
  } = useApp();

  const mission = db.missions.find((m) => m.id === activeMissionId) || null;
  const indicator = mission ? db.indicators.find((i) => i.id === mission.indicator_id) || null : null;

  // Ordered strictly Knowing -> Applying (TC18)
  const items = useMemo(() => {
    if (!mission) return [];
    return getOrderedMissionQuestions(mission.id, db.mission_questions, db.questions);
  }, [mission, db.mission_questions, db.questions]);

  const attemptIdRef = useRef<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<OptionKey | null>(null);
  const [checkedFeedback, setCheckedFeedback] = useState<{
    isCorrect: boolean;
    correctOption: OptionKey;
    explanation: string;
  } | null>(null);
  const [summary, setSummary] = useState<{ score: number; points: number } | null>(null);

  useEffect(() => {
    if (mission && !attemptIdRef.current) {
      const ma = startMissionAttempt(mission.id);
      attemptIdRef.current = ma.id;
    }
  }, [mission, startMissionAttempt]);

  if (!mission || items.length === 0) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-8 text-center space-y-3">
        <p className="text-sm text-slate-600">Misi latihan tidak ditemukan atau belum berisi soal.</p>
        <button
          type="button"
          onClick={() => navigateSiswa('misi_list')}
          className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg"
        >
          Kembali ke Daftar Misi
        </button>
      </div>
    );
  }

  if (summary) {
    return (
      <div className="max-w-xl mx-auto rounded-xl bg-white border border-slate-200 p-8 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
          <Award className="w-7 h-7 text-emerald-700" />
        </div>
        <div>
          <p className="text-xs font-semibold text-emerald-700">Misi Selesai</p>
          <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
            {mission.title}
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Indikator <span className="font-mono font-semibold text-slate-900">{indicator?.code}</span>{' '}
            telah selesai Anda latih secara bertahap dari level Knowing hingga Applying.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Skor Akhir Misi</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
              {summary.score}
            </p>
          </div>
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <p className="text-xs text-blue-800">Poin Diperoleh</p>
            <p className="font-mono tabular-nums text-3xl font-bold text-blue-900 mt-1">
              +{summary.points}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigateSiswa('misi_list')}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            Daftar Misi Lainnya
          </button>
          <button
            type="button"
            onClick={() => navigateSiswa('progres')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            <span>Lihat Progres Saya</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const activeItem = items[idx];
  const question = activeItem.question;
  const isKnowing = activeItem.step_level === 'knowing';

  const handleCheckAnswer = () => {
    if (!selected || !attemptIdRef.current) return;
    const fb = recordMissionAnswer(attemptIdRef.current, question.id, selected);
    setCheckedFeedback(fb);
  };

  const handleNext = async () => {
    if (idx < items.length - 1) {
      setIdx((i) => i + 1);
      setSelected(null);
      setCheckedFeedback(null);
    } else if (attemptIdRef.current) {
      const finished = completeMissionAttempt(attemptIdRef.current, items.length);
      if (finished) {
        await swalScoreCelebration({
          title: 'Misi Latihan Selesai!',
          subtitle: `Indikator ${indicator?.code || ''} telah berhasil dilatih dari level Knowing hingga Applying.`,
          score: finished.score,
          secondaryLabel: 'Poin Diperoleh',
          secondaryValue: `+${finished.points_earned} poin`,
          confirmText: 'Lihat Ringkasan Misi',
        });
        setSummary({ score: finished.score, points: finished.points_earned });
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Mission Scenario Context */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-mono font-semibold text-slate-900">
            {indicator?.code} · Tahap {idx + 1} dari {items.length}
          </span>
          <span
            className={`font-semibold ${isKnowing ? 'text-blue-700' : 'text-teal-700'}`}
          >
            Level: {isKnowing ? 'Knowing (Dasar)' : 'Applying (Penerapan Kasus)'}
          </span>
        </div>
        <h2 className="font-display text-lg font-bold text-slate-900">{mission.title}</h2>
        <p className="text-xs text-slate-600 leading-relaxed">{mission.scenario}</p>

        {/* Stepper bar */}
        <div className="grid gap-1.5 pt-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
          {items.map((it, sIdx) => (
            <div
              key={it.id}
              className={`h-1.5 rounded-full transition-colors ${
                sIdx < idx
                  ? 'bg-emerald-600'
                  : sIdx === idx
                  ? 'bg-blue-700'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Active Mission Question */}
      <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <StimulusBlock question={question} />

        <h3 className="text-base font-semibold text-slate-900 leading-relaxed">
          {question.question_text}
        </h3>

        <div className="space-y-2.5">
          {OPTION_KEYS.filter((k) => Boolean(question.options[k])).map((k) => {
            const isSelected = selected === k;
            const showCorrect = checkedFeedback && k === checkedFeedback.correctOption;
            const showWrong =
              checkedFeedback && isSelected && !checkedFeedback.isCorrect;

            return (
              <button
                key={k}
                type="button"
                disabled={Boolean(checkedFeedback)}
                onClick={() => setSelected(k)}
                className={`w-full text-left flex items-start gap-3.5 rounded-xl border px-4 py-3 text-sm transition-colors ${
                  showCorrect
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium'
                    : showWrong
                    ? 'bg-red-50 border-red-400 text-red-950 font-medium'
                    : isSelected
                    ? 'bg-blue-50 border-blue-700 text-slate-950 font-medium'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                } disabled:cursor-default`}
              >
                <span
                  className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 ${
                    showCorrect
                      ? 'bg-emerald-700 text-white'
                      : showWrong
                      ? 'bg-red-700 text-white'
                      : isSelected
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {k}
                </span>
                <span className="leading-relaxed">{question.options[k]}</span>
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback Panel (FR-13) */}
        {checkedFeedback && (
          <div
            className={`rounded-xl border p-4 space-y-2 ${
              checkedFeedback.isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-red-50 border-red-200 text-red-950'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {checkedFeedback.isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Jawaban Anda Benar!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-red-700" />
                  <span>
                    Belum Tepat — Kunci Jawaban: {checkedFeedback.correctOption}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-800">
              {checkedFeedback.explanation}
            </p>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          {!checkedFeedback ? (
            <button
              type="button"
              disabled={!selected}
              onClick={handleCheckAnswer}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-40 whitespace-nowrap"
            >
              Periksa Jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
            >
              <span>
                {idx < items.length - 1 ? 'Lanjut ke Butir Berikutnya' : 'Selesaikan Misi'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
