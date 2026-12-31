import { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Play,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  calculateStudentGamification,
  getRecommendedMissionsForStudent,
} from '../../utils/scoring';
import { formatIndonesianDate, isAssessmentInActivePeriod } from '../../utils/security';

export function SiswaDashboard() {
  const { db, currentUser, navigateSiswa, startOrResumeAssessment } = useApp();

  const data = useMemo(() => {
    if (!currentUser) return null;

    const availableAssessments = db.assessments.filter(
      (a) => a.status === 'published' && isAssessmentInActivePeriod(a.start_at, a.end_at)
    );

    const posttest = db.assessments.find((a) => a.type === 'posttest') || null;
    const posttestSubmitted = posttest
      ? db.assessment_attempts.find(
          (at) =>
            at.assessment_id === posttest.id &&
            at.user_id === currentUser.id &&
            at.status === 'submitted'
        ) || null
      : null;

    const { recommended, weakIndicatorIds, latestAttempt } = getRecommendedMissionsForStudent(
      currentUser.id,
      db.assessments,
      db.assessment_attempts,
      db.indicator_results,
      db.missions
    );

    const gamification = calculateStudentGamification(
      currentUser.id,
      db.mission_attempts,
      recommended.length
    );

    const indMap = new Map(db.indicators.map((i) => [i.id, i]));
    const completedMissionIds = new Set(
      db.mission_attempts
        .filter((ma) => ma.user_id === currentUser.id && ma.status === 'completed')
        .map((ma) => ma.mission_id)
    );

    return {
      availableAssessments,
      posttest,
      posttestSubmitted,
      recommended,
      weakIndicatorIds,
      latestAttempt,
      gamification,
      indMap,
      completedMissionIds,
    };
  }, [db, currentUser]);

  if (!currentUser || !data) return null;

  const {
    availableAssessments,
    posttest,
    posttestSubmitted,
    recommended,
    latestAttempt,
    gamification,
    indMap,
    completedMissionIds,
  } = data;

  return (
    <div className="space-y-8">
      {/* Engaging Gradient Student Welcome Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-teal-600 p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold text-sky-200 tracking-wide">
              {currentUser.class_name} · NIS {currentUser.nis_nisn || '-'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Semangat belajar, {currentUser.name.split(' ')[0]}!
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">
              Selesaikan asesmen diagnostik, tuntaskan misi adaptif sesuai indikator yang perlu
              diperkuat, lalu buktikan peningkatanmu di halaman Posttest.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-300 mb-0.5">
                <Trophy className="w-4 h-4" />
              </div>
              <p className="font-mono tabular-nums text-2xl font-extrabold text-white">
                {gamification.totalPoints}
              </p>
              <p className="text-[11px] text-blue-100">Total Poin</p>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-sky-200 mt-0.5">Level</p>
              <p className="font-mono tabular-nums text-2xl font-extrabold text-white">
                {gamification.level}
              </p>
              <p className="text-[11px] text-blue-100 truncate max-w-[96px]">
                {gamification.levelLabel}
              </p>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-emerald-200 mt-0.5">Progres</p>
              <p className="font-mono tabular-nums text-2xl font-extrabold text-white">
                {gamification.completionPct}%
              </p>
              <p className="text-[11px] text-blue-100">Misi Selesai</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Action Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigateSiswa('hasil')}
          className="text-left rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:-translate-y-0.5 p-5 transition-all cursor-pointer group"
        >
          <p className="text-xs font-semibold text-blue-700">Tahap 1 · Diagnosis</p>
          <h3 className="font-display text-base font-bold text-slate-900 mt-1">
            Peta Indikator & Umpan Balik
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {latestAttempt
              ? `Skor terakhir ${latestAttempt.total_score} (L ${latestAttempt.literacy_score} · N ${latestAttempt.numeracy_score})`
              : 'Kerjakan pretest untuk membuka peta kompetensi.'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateSiswa('misi_list')}
          className="text-left rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:-translate-y-0.5 p-5 transition-all cursor-pointer"
        >
          <p className="text-xs font-semibold text-teal-700">Tahap 2 · Latihan</p>
          <h3 className="font-display text-base font-bold text-slate-900 mt-1">
            Misi Latihan Adaptif
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {recommended.length > 0
              ? `${recommended.length} misi direkomendasikan khusus untukmu.`
              : 'Jelajahi 8 misi bertahap Knowing → Applying.'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateSiswa('posttest')}
          className="text-left rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 hover:-translate-y-0.5 p-5 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-indigo-700">Tahap 3 · Evaluasi</p>
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <h3 className="font-display text-base font-bold text-slate-900 mt-1">
            Halaman Posttest
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {posttestSubmitted
              ? `Selesai dengan skor ${posttestSubmitted.total_score}. Cek grafik N-Gain!`
              : posttest?.status === 'published'
              ? 'Posttest sudah dibuka dan siap dikerjakan.'
              : 'Menunggu guru memublikasikan paket Posttest.'}
          </p>
        </button>
      </section>

      {/* Latest Diagnostic Summary */}
      {latestAttempt && (
        <section className="rounded-2xl bg-white border border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ringkasan Hasil Terakhir
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Dikirim pada {formatIndonesianDate(latestAttempt.submitted_at)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateSiswa('hasil', { attemptId: latestAttempt.id })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
            >
              <span>Lihat Peta Indikator & Umpan Balik</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Skor Total</p>
              <p className="font-mono tabular-nums text-3xl font-extrabold text-slate-900 mt-1">
                {latestAttempt.total_score}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
              <p className="text-xs font-semibold text-blue-800">Literasi Membaca</p>
              <p className="font-mono tabular-nums text-3xl font-extrabold text-blue-950 mt-1">
                {latestAttempt.literacy_score}
              </p>
            </div>
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-4">
              <p className="text-xs font-semibold text-teal-800">Numerasi</p>
              <p className="font-mono tabular-nums text-3xl font-extrabold text-teal-950 mt-1">
                {latestAttempt.numeracy_score}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Available Assessments */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Asesmen Aktif Tersedia
          </h3>
          <span className="text-xs text-slate-500">{availableAssessments.length} paket aktif</span>
        </div>

        {availableAssessments.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
            Belum ada paket asesmen yang dipublikasikan oleh guru saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableAssessments.map((assess) => {
              const qCount = db.assessment_questions.filter(
                (aq) => aq.assessment_id === assess.id
              ).length;
              const userSubmitted = db.assessment_attempts
                .filter(
                  (at) =>
                    at.assessment_id === assess.id &&
                    at.user_id === currentUser.id &&
                    at.status === 'submitted'
                )
                .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''))[0];
              const inProgress = db.assessment_attempts.find(
                (at) =>
                  at.assessment_id === assess.id &&
                  at.user_id === currentUser.id &&
                  at.status === 'in_progress'
              );

              return (
                <div
                  key={assess.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:shadow-sm transition-shadow"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-600">
                        {assess.type === 'diagnostik' ? 'Asesmen Diagnostik (Pretest)' : 'Posttest Paralel'}
                      </span>
                      {userSubmitted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selesai · {userSubmitted.total_score}
                        </span>
                      ) : inProgress ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Berlangsung
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          Siap dikerjakan
                        </span>
                      )}
                    </div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {assess.title}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {qCount} butir soal · {assess.duration_minutes} menit
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    {userSubmitted ? (
                      <button
                        type="button"
                        onClick={() => navigateSiswa('hasil', { attemptId: userSubmitted.id })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap cursor-pointer"
                      >
                        <span>Lihat Hasil</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (assess.type === 'posttest') {
                            navigateSiswa('posttest');
                          } else {
                            const att = startOrResumeAssessment(assess.id);
                            navigateSiswa('asesmen_runner', {
                              assessmentId: assess.id,
                              attemptId: att.id,
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{inProgress ? 'Lanjutkan' : 'Mulai Sekarang'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recommended Missions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Rekomendasi Misi Latihan Adaptif
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Disesuaikan otomatis berdasarkan indikator yang belum mencapai batas penguasaan
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateSiswa('misi_list')}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
          >
            Semua Misi
          </button>
        </div>

        {!latestAttempt ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
            <Compass className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">
              Rekomendasi muncul setelah asesmen diagnostik selesai
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Selesaikan pretest di atas agar sistem memetakan misi paling pas untukmu.
            </p>
          </div>
        ) : recommended.length === 0 ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Hebat! Seluruh indikator pada misi yang tersedia telah tuntas
              </p>
              <p className="text-xs text-emerald-800 mt-1">
                Lanjutkan ke halaman Posttest apabila guru sudah membukanya, atau ulangi misi untuk
                latihan tambahan.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommended.slice(0, 3).map((m) => {
              const ind = indMap.get(m.indicator_id);
              const done = completedMissionIds.has(m.id);
              return (
                <div
                  key={m.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-800">{ind?.code}</span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selesai
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-700">Disarankan</span>
                      )}
                    </div>
                    <h4 className="font-display text-sm font-bold text-slate-900 leading-snug">
                      {m.title}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateSiswa('misi_runner', { missionId: m.id })}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
                  >
                    <span>{done ? 'Ulangi Misi' : 'Mulai Misi'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
