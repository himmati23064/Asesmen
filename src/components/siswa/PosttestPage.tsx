import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  Play,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateNGain, getRecommendedMissionsForStudent } from '../../utils/scoring';
import { formatIndonesianDate, isAssessmentInActivePeriod } from '../../utils/security';
import { swalConfirm } from '../../utils/swal';

export function PosttestPage() {
  const { db, currentUser, navigateSiswa, startOrResumeAssessment } = useApp();

  const data = useMemo(() => {
    if (!currentUser) return null;
    const posttest = db.assessments.find((a) => a.type === 'posttest') || null;
    const pretestIds = new Set(
      db.assessments.filter((a) => a.type === 'diagnostik').map((a) => a.id)
    );

    const submittedAll = db.assessment_attempts
      .filter((at) => at.user_id === currentUser.id && at.status === 'submitted')
      .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));

    const latestPre = submittedAll.find((at) => pretestIds.has(at.assessment_id)) || null;
    const latestPost = posttest
      ? submittedAll.find((at) => at.assessment_id === posttest.id) || null
      : null;

    const inProgressPost = posttest
      ? db.assessment_attempts.find(
          (at) =>
            at.assessment_id === posttest.id &&
            at.user_id === currentUser.id &&
            at.status === 'in_progress'
        ) || null
      : null;

    const postQuestions = posttest
      ? db.assessment_questions.filter((aq) => aq.assessment_id === posttest.id)
      : [];

    const indMap = new Map(db.indicators.map((i) => [i.id, i]));
    const qMap = new Map(db.questions.map((q) => [q.id, q]));
    const litCount = postQuestions.filter((aq) => {
      const q = qMap.get(aq.question_id);
      const ind = q ? indMap.get(q.indicator_id) : null;
      return ind?.domain === 'literasi_membaca';
    }).length;
    const numCount = postQuestions.length - litCount;

    const { recommended } = getRecommendedMissionsForStudent(
      currentUser.id,
      db.assessments,
      db.assessment_attempts,
      db.indicator_results,
      db.missions
    );

    const completedMissionIds = new Set(
      db.mission_attempts
        .filter((ma) => ma.user_id === currentUser.id && ma.status === 'completed')
        .map((ma) => ma.mission_id)
    );

    const isOpen =
      posttest !== null &&
      posttest.status === 'published' &&
      isAssessmentInActivePeriod(posttest.start_at, posttest.end_at);

    const ngain = calculateNGain(
      latestPre ? latestPre.total_score : null,
      latestPost ? latestPost.total_score : null
    );

    return {
      posttest,
      latestPre,
      latestPost,
      inProgressPost,
      totalItems: postQuestions.length,
      litCount,
      numCount,
      recommended,
      completedMissionsCount: completedMissionIds.size,
      isOpen,
      ngain,
    };
  }, [db, currentUser]);

  if (!currentUser || !data) return null;

  const {
    posttest,
    latestPre,
    latestPost,
    inProgressPost,
    totalItems,
    litCount,
    numCount,
    recommended,
    completedMissionsCount,
    isOpen,
    ngain,
  } = data;

  const handleStartPosttest = async () => {
    if (!posttest) return;
    if (!inProgressPost) {
      const ok = await swalConfirm({
        title: 'Mulai Posttest Sekarang?',
        text: `Anda akan mengerjakan ${totalItems} butir soal paralel dalam waktu ${posttest.duration_minutes} menit. Pastikan koneksi stabil dan jawab setiap soal dengan teliti.`,
        confirmText: 'Ya, Mulai Posttest',
        cancelText: 'Nanti Dulu',
        tone: 'primary',
        icon: 'question',
      });
      if (!ok) return;
    }
    const att = startOrResumeAssessment(posttest.id);
    navigateSiswa('asesmen_runner', {
      assessmentId: posttest.id,
      attemptId: att.id,
    });
  };

  if (!posttest) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
        <Award className="w-10 h-10 text-slate-300 mx-auto" />
        <h2 className="font-display text-xl font-bold text-slate-900">
          Paket Posttest Belum Tersedia
        </h2>
        <p className="text-sm text-slate-500">
          Guru pengampu belum menambahkan paket evaluasi akhir (posttest) untuk kelas ini.
        </p>
      </div>
    );
  }

  const compareChartData =
    latestPre && latestPost
      ? [
          {
            domain: 'Literasi Membaca',
            Pretest: latestPre.literacy_score,
            Posttest: latestPost.literacy_score,
          },
          {
            domain: 'Numerasi',
            Pretest: latestPre.numeracy_score,
            Posttest: latestPost.numeracy_score,
          },
          {
            domain: 'Skor Total',
            Pretest: latestPre.total_score,
            Posttest: latestPost.total_score,
          },
        ]
      : [];

  return (
    <div className="space-y-6">
      {/* Hero Card */}
      <section className="rounded-2xl bg-gradient-to-br from-indigo-700 via-blue-700 to-teal-600 p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold text-sky-200 tracking-wide">
              Evaluasi Akhir Materi Routing · Kelas XI TKJ
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {posttest.title}
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed">{posttest.instructions}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-mono tabular-nums text-white/95">
              <span>{totalItems} soal paralel</span>
              <span>Literasi {litCount} · Numerasi {numCount}</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {posttest.duration_minutes} menit
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {latestPost ? (
              <button
                type="button"
                onClick={() => navigateSiswa('hasil', { attemptId: latestPost.id })}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-indigo-900 bg-white hover:bg-blue-50 rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Lihat Hasil & Pembahasan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : isOpen ? (
              <button
                type="button"
                onClick={handleStartPosttest}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-indigo-900 bg-white hover:bg-blue-50 rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 fill-indigo-900" />
                <span>{inProgressPost ? 'Lanjutkan Posttest' : 'Mulai Posttest'}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-white/15 border border-white/25 rounded-xl whitespace-nowrap">
                <Lock className="w-4 h-4" />
                <span>Belum Dibuka oleh Guru</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Locked notice */}
      {!isOpen && !latestPost && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex items-start gap-3.5">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-sm font-bold text-amber-950">
              Posttest masih berstatus Draft
            </h3>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              Guru pengampu akan memublikasikan posttest setelah seluruh kelas menyelesaikan sesi
              latihan adaptif. Gunakan waktu ini untuk menuntaskan misi rekomendasi Anda.
            </p>
            <button
              type="button"
              onClick={() => navigateSiswa('misi_list')}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-amber-950 underline hover:opacity-80 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Buka Misi Latihan Adaptif</span>
            </button>
          </div>
        </div>
      )}

      {/* Pre vs Post Comparison if completed */}
      {latestPost && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 grid grid-cols-1 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">Skor Posttest Anda</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Selesai
                </span>
              </div>
              <p className="font-mono tabular-nums text-4xl font-extrabold text-slate-900 mt-1">
                {latestPost.total_score}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Dikirim {formatIndonesianDate(latestPost.submitted_at)} · Literasi{' '}
                {latestPost.literacy_score} · Numerasi {latestPost.numeracy_score}
              </p>
            </div>

            {latestPre && (
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <TrendingUp className="w-4 h-4" />
                  <p className="text-xs font-bold">Peningkatan (N-Gain)</p>
                </div>
                <div className="flex items-baseline gap-3 mt-2">
                  <p className="font-mono tabular-nums text-3xl font-extrabold text-emerald-950">
                    {ngain.value !== null ? ngain.value : '-'}
                  </p>
                  <p className="text-sm font-semibold text-emerald-800">
                    Kategori {ngain.category}
                  </p>
                </div>
                <p className="text-xs text-emerald-800 mt-1 font-mono tabular-nums">
                  Pretest {latestPre.total_score} → Posttest {latestPost.total_score} (
                  {latestPost.total_score - latestPre.total_score >= 0 ? '+' : ''}
                  {Math.round((latestPost.total_score - latestPre.total_score) * 10) / 10} poin)
                </p>
              </div>
            )}
          </div>

          {compareChartData.length > 0 && (
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 flex flex-col">
              <h3 className="font-display text-base font-bold text-slate-900">
                Perbandingan Skor Pretest vs Posttest
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Pantau perkembangan Anda pada Literasi Membaca dan Numerasi
              </p>
              <div className="flex-1 min-h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compareChartData} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="domain" tick={{ fill: '#475569', fontSize: 12 }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#CBD5E1', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Pretest" fill="#94A3B8" radius={[6, 6, 0, 0]} maxBarSize={42} />
                    <Bar dataKey="Posttest" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Readiness Checklist */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6">
        <h3 className="font-display text-base font-bold text-slate-900 mb-4">
          Checklist Kesiapan Sebelum Posttest
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
            {latestPre ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900">1. Asesmen Pretest</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {latestPre
                  ? `Selesai dengan skor ${latestPre.total_score}`
                  : 'Disarankan dikerjakan terlebih dahulu'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
            {completedMissionsCount > 0 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Compass className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900">2. Misi Latihan Adaptif</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {completedMissionsCount} misi selesai dari {Math.max(recommended.length, completedMissionsCount)} target
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
            {latestPost ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Award className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-900">3. Evaluasi Posttest</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {latestPost
                  ? `Selesai dengan skor ${latestPost.total_score}`
                  : isOpen
                  ? 'Terbuka dan siap dikerjakan'
                  : 'Menunggu publikasi guru'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
