import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDomainLabel } from '../../utils/scoring';
import { formatIndonesianDateTime } from '../../utils/security';
import { StimulusBlock } from '../StimulusBlock';

export function HasilAsesmen() {
  const { db, currentUser, activeAttemptId, navigateSiswa } = useApp();
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string | null>(null);

  const submittedAttempts = useMemo(() => {
    if (!currentUser) return [];
    return db.assessment_attempts
      .filter((a) => a.user_id === currentUser.id && a.status === 'submitted')
      .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));
  }, [db.assessment_attempts, currentUser]);

  const attempt =
    submittedAttempts.find((a) => a.id === activeAttemptId) || submittedAttempts[0] || null;

  const assessment = attempt
    ? db.assessments.find((a) => a.id === attempt.assessment_id) || null
    : null;

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);
  const qMap = useMemo(() => new Map(db.questions.map((q) => [q.id, q])), [db.questions]);

  const indicatorResults = useMemo(() => {
    if (!attempt) return [];
    return db.indicator_results
      .filter((r) => r.attempt_id === attempt.id)
      .sort((a, b) => {
        const codeA = indMap.get(a.indicator_id)?.code || '';
        const codeB = indMap.get(b.indicator_id)?.code || '';
        return codeA.localeCompare(codeB);
      });
  }, [attempt, db.indicator_results, indMap]);

  const answers = useMemo(() => {
    if (!attempt) return [];
    return db.assessment_answers.filter((ans) => ans.attempt_id === attempt.id);
  }, [attempt, db.assessment_answers]);

  if (!attempt || !assessment) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-10 text-center space-y-3">
        <p className="font-display text-lg font-bold text-slate-900">
          Belum Ada Hasil Asesmen
        </p>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Selesaikan paket asesmen diagnostik yang tersedia di Beranda untuk melihat skor, peta
          indikator, serta umpan balik konsep.
        </p>
        <button
          type="button"
          onClick={() => navigateSiswa('dashboard')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
        >
          <span>Ke Beranda</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const activeIndId = selectedIndicatorId || indicatorResults[0]?.indicator_id || null;
  const activeInd = activeIndId ? indMap.get(activeIndId) || null : null;
  const activeIndResult = indicatorResults.find((r) => r.indicator_id === activeIndId) || null;
  const activeIndQuestions = answers
    .map((ans) => ({ ans, question: qMap.get(ans.question_id) }))
    .filter((item): item is { ans: typeof item.ans; question: NonNullable<typeof item.question> } =>
      Boolean(item.question && item.question.indicator_id === activeIndId)
    );

  const weakCount = indicatorResults.filter((r) => !r.is_mastered).length;
  const masteredCount = indicatorResults.filter((r) => r.is_mastered).length;

  const domainData = [
    { name: 'Literasi Membaca', skor: attempt.literacy_score },
    { name: 'Numerasi', skor: attempt.numeracy_score },
    { name: 'Total', skor: attempt.total_score },
  ];

  return (
    <div className="space-y-8">
      {/* Header & Attempt Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{assessment.title}</h2>
          <p className="text-xs text-slate-500 mt-1">
            Dikirim pada {formatIndonesianDateTime(attempt.submitted_at)} · {masteredCount} indikator
            tuntas · {weakCount} perlu diperkuat
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateSiswa('misi_list')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4" />
          <span>Lihat Misi Latihan</span>
        </button>
      </div>

      {/* Score Overview + Domain Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 grid grid-cols-1 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Skor Total</p>
              <p className="text-xs text-slate-400 mt-0.5">Bobot benar = 1, salah/kosong = 0</p>
            </div>
            <p className="font-mono tabular-nums text-4xl font-bold text-slate-900">
              {attempt.total_score}
            </p>
          </div>
          <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-900">Domain Literasi Membaca</p>
              <p className="text-xs text-blue-700 mt-0.5">Rumus N = (R / S) × 100</p>
            </div>
            <p className="font-mono tabular-nums text-3xl font-bold text-blue-950">
              {attempt.literacy_score}
            </p>
          </div>
          <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-teal-900">Domain Numerasi</p>
              <p className="text-xs text-teal-700 mt-0.5">Rumus N = (R / S) × 100</p>
            </div>
            <p className="font-mono tabular-nums text-3xl font-bold text-teal-950">
              {attempt.numeracy_score}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 flex flex-col">
          <h3 className="font-display text-base font-bold text-slate-900 mb-1">
            Perbandingan Capaian Domain
          </h3>
          <p className="text-xs text-slate-500 mb-4">Skor dalam skala 0–100</p>
          <div className="flex-1 min-h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainData} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', borderColor: '#CBD5E1', fontSize: '12px' }} />
                <Bar dataKey="skor" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={64} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Interactive Indicator Map & Concept Feedback (TC15 & TC16) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Clickable Indicators List */}
        <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-slate-900">
              Peta Penguasaan Indikator
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik indikator untuk melihat rincian jawaban dan penjelasan konsep
            </p>
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {indicatorResults.map((ir) => {
              const ind = indMap.get(ir.indicator_id);
              const selected = ir.indicator_id === activeIndId;
              return (
                <button
                  key={ir.id}
                  type="button"
                  onClick={() => setSelectedIndicatorId(ir.indicator_id)}
                  className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                    selected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900">{ind?.code}</span>
                      <span className="text-slate-500">
                        {ind ? getDomainLabel(ind.domain) : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1 line-clamp-2 leading-snug">
                      {ind?.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px] font-medium">
                      {ir.is_mastered ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Tuntas
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-700">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Perlu Diperkuat
                        </span>
                      )}
                      <span className="text-slate-400">·</span>
                      <span className="font-mono tabular-nums text-slate-600">
                        {ir.score} ({ir.correct_count}/{ir.total_count})
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${selected ? 'text-blue-700' : 'text-slate-300'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Per-Question Feedback */}
        <div className="lg:col-span-7 space-y-4">
          {activeInd && activeIndResult && (
            <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-mono font-semibold text-slate-500">
                    {activeInd.code} · {getDomainLabel(activeInd.domain)} · KKM {activeInd.mastery_threshold}
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                    {activeInd.description}
                  </h3>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                    {activeIndResult.score}
                  </p>
                  {activeIndResult.is_mastered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tuntas
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Perlu Diperkuat
                    </span>
                  )}
                </div>
              </div>

              {activeIndQuestions.map(({ ans, question }, idx) => (
                <div key={ans.id} className="space-y-4 pt-2 border-t first:border-t-0 first:pt-0 border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Rincian Butir {idx + 1}
                    </span>
                    {ans.is_correct ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Benar (+1)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                        <XCircle className="w-4 h-4" />
                        {ans.selected_option === null ? 'Kosong (0)' : 'Salah (0)'}
                      </span>
                    )}
                  </div>

                  <StimulusBlock question={question} compact />
                  <p className="text-sm font-semibold text-slate-900">{question.question_text}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div
                      className={`rounded-lg border px-3.5 py-2.5 ${
                        ans.is_correct
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-red-50 border-red-200 text-red-950'
                      }`}
                    >
                      <p className="font-semibold opacity-75 mb-0.5">Jawaban Anda</p>
                      <p className="font-medium">
                        {ans.selected_option
                          ? `${ans.selected_option}. ${question.options[ans.selected_option] || ''}`
                          : 'Tidak dijawab'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-emerald-950">
                      <p className="font-semibold opacity-75 mb-0.5">Kunci Jawaban</p>
                      <p className="font-medium">
                        {question.correct_option}. {question.options[question.correct_option]}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-800">
                    <p className="text-xs font-semibold text-slate-700 mb-1">Penjelasan Konsep</p>
                    <p className="leading-relaxed">{question.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
