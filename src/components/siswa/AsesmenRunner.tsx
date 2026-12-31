import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Send,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OptionKey } from '../../types';
import { getDomainLabel } from '../../utils/scoring';
import { swalConfirm, swalScoreCelebration } from '../../utils/swal';
import { StimulusBlock } from '../StimulusBlock';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function AsesmenRunner() {
  const {
    db,
    activeAssessmentId,
    activeAttemptId,
    saveDraftAnswer,
    submitAssessment,
    navigateSiswa,
  } = useApp();

  const [currentIdx, setCurrentIdx] = useState(0);

  const assessment = db.assessments.find((a) => a.id === activeAssessmentId) || null;
  const attempt = db.assessment_attempts.find((a) => a.id === activeAttemptId) || null;

  const items = useMemo(() => {
    if (!assessment) return [];
    const qMap = new Map(db.questions.map((q) => [q.id, q]));
    return db.assessment_questions
      .filter((aq) => aq.assessment_id === assessment.id)
      .sort((a, b) => a.order_number - b.order_number)
      .map((aq) => ({ ...aq, question: qMap.get(aq.question_id) }))
      .filter((it): it is typeof it & { question: NonNullable<typeof it.question> } =>
        Boolean(it.question)
      );
  }, [assessment, db.assessment_questions, db.questions]);

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);

  if (!assessment || !attempt || items.length === 0) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-8 text-center">
        <p className="text-sm text-slate-600">Sesi asesmen tidak ditemukan atau belum memiliki soal.</p>
        <button
          type="button"
          onClick={() => navigateSiswa('dashboard')}
          className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const draftAnswers = attempt.draft_answers || {};
  const activeItem = items[currentIdx];
  const activeQuestion = activeItem.question;
  const activeIndicator = indMap.get(activeQuestion.indicator_id);
  const selectedOpt = draftAnswers[activeQuestion.id] || null;
  const answeredCount = items.filter((it) => Boolean(draftAnswers[it.question.id])).length;
  const unansweredCount = items.length - answeredCount;

  const handleFinalizeSubmit = async () => {
    const ok = await swalConfirm({
      icon: unansweredCount > 0 ? 'warning' : 'question',
      tone: unansweredCount > 0 ? 'warning' : 'success',
      title:
        unansweredCount > 0
          ? `Masih ada ${unansweredCount} soal kosong!`
          : `Kirim ${assessment.type === 'posttest' ? 'Posttest' : 'Asesmen'} Sekarang?`,
      text:
        unansweredCount > 0
          ? `Anda baru menjawab ${answeredCount} dari ${items.length} soal. Soal yang kosong akan dihitung bernilai 0. Tetap kirim sekarang?`
          : `Seluruh ${items.length} soal sudah terjawab. Sistem akan langsung menampilkan skor, peta indikator, dan umpan balik otomatis.`,
      confirmText: unansweredCount > 0 ? 'Tetap Kirim' : 'Ya, Kirim Sekarang',
      cancelText: 'Periksa Lagi',
    });
    if (!ok) return;

    const result = submitAssessment(attempt.id);
    if (result) {
      await swalScoreCelebration({
        title:
          assessment.type === 'posttest'
            ? 'Selamat! Posttest Selesai'
            : 'Asesmen Diagnostik Selesai!',
        subtitle:
          assessment.type === 'posttest'
            ? 'Lihat perkembangan skor Anda dibanding pretest serta pembahasan tiap indikator.'
            : 'Peta penguasaan indikator dan rekomendasi misi adaptif sudah siap untuk Anda.',
        score: result.total_score,
        litScore: result.literacy_score,
        numScore: result.numeracy_score,
        confirmText:
          assessment.type === 'posttest'
            ? 'Lihat Hasil & N-Gain'
            : 'Lihat Peta Indikator',
      });
      if (assessment.type === 'posttest') {
        navigateSiswa('posttest');
      } else {
        navigateSiswa('hasil', { attemptId: result.id });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Assessment Title Bar */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">{assessment.title}</h2>
          <p className="text-xs text-slate-500 font-mono tabular-nums mt-1">
            Terjawab {answeredCount} / {items.length} soal · Belum dijawab {unansweredCount}
          </p>
        </div>
        <button
          type="button"
          onClick={handleFinalizeSubmit}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>Kirim Asesmen</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Question Area */}
        <div className="lg:col-span-8 rounded-xl bg-white border border-slate-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="text-xs text-slate-500">
              <span className="font-display font-bold text-slate-900 text-sm mr-2">
                Soal {currentIdx + 1} dari {items.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="ml-2 font-mono font-semibold text-slate-700">
                {activeIndicator?.code}
              </span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span
                className={
                  activeIndicator?.domain === 'literasi_membaca'
                    ? 'text-blue-700 font-medium'
                    : 'text-teal-700 font-medium'
                }
              >
                {activeIndicator ? getDomainLabel(activeIndicator.domain) : ''}
              </span>
            </div>
            <span className="text-xs text-slate-400">
              {selectedOpt ? `Pilihan tersimpan: ${selectedOpt}` : 'Belum dipilih'}
            </span>
          </div>

          <StimulusBlock question={activeQuestion} />

          <h3 className="text-base sm:text-[17px] font-semibold text-slate-900 leading-relaxed">
            {activeQuestion.question_text}
          </h3>

          <div className="space-y-2.5" role="radiogroup" aria-label={`Pilihan jawaban soal ${currentIdx + 1}`}>
            {OPTION_KEYS.filter((k) => Boolean(activeQuestion.options[k])).map((k) => {
              const isSelected = selectedOpt === k;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => saveDraftAnswer(attempt.id, activeQuestion.id, k)}
                  className={`w-full text-left flex items-start gap-3.5 rounded-xl border px-4 py-3.5 text-sm transition-colors ${
                    isSelected
                      ? 'bg-blue-50 border-blue-700 text-slate-950 font-medium ring-1 ring-blue-700/20'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {k}
                  </span>
                  <span className="leading-relaxed">{activeQuestion.options[k]}</span>
                </button>
              );
            })}
          </div>

          {/* Prev / Next Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>
            {currentIdx < items.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(items.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap"
              >
                <span>Selanjutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalizeSubmit}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>Selesai & Kirim</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Number Navigator */}
        <aside className="lg:col-span-4 rounded-xl bg-white border border-slate-200 p-5 space-y-4 sticky top-20">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-bold text-slate-900">Navigasi Nomor Soal</h4>
            <span className="font-mono tabular-nums text-xs text-slate-500">
              {answeredCount}/{items.length}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {items.map((it, idx) => {
              const answered = Boolean(draftAnswers[it.question.id]);
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-lg font-mono tabular-nums text-xs font-semibold border transition-colors ${
                    isCurrent
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : answered
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300" />
              Terjawab
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-white border border-slate-300" />
              Kosong
            </span>
          </div>
        </aside>
      </div>

    </div>
  );
}
