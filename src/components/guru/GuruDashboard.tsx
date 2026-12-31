import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatIndonesianDateTime } from '../../utils/security';

export function GuruDashboard() {
  const { db, navigateGuru } = useApp();

  const stats = useMemo(() => {
    const students = db.users.filter((u) => u.role === 'siswa');
    const activeStudents = students.filter((u) => u.is_active);
    const activeAssessments = db.assessments.filter((a) => a.status === 'published');
    const submittedAttempts = db.assessment_attempts.filter((a) => a.status === 'submitted');
    const completedMissions = db.mission_attempts.filter((m) => m.status === 'completed');

    const avgTotal =
      submittedAttempts.length > 0
        ? Math.round(
            (submittedAttempts.reduce((s, a) => s + a.total_score, 0) / submittedAttempts.length) *
              10
          ) / 10
        : 0;
    const avgLit =
      submittedAttempts.length > 0
        ? Math.round(
            (submittedAttempts.reduce((s, a) => s + a.literacy_score, 0) /
              submittedAttempts.length) *
              10
          ) / 10
        : 0;
    const avgNum =
      submittedAttempts.length > 0
        ? Math.round(
            (submittedAttempts.reduce((s, a) => s + a.numeracy_score, 0) /
              submittedAttempts.length) *
              10
          ) / 10
        : 0;

    // Indicators most frequently below mastery threshold
    const indicatorFailMap = new Map<string, { fail: number; total: number }>();
    for (const r of db.indicator_results) {
      const cur = indicatorFailMap.get(r.indicator_id) || { fail: 0, total: 0 };
      cur.total += 1;
      if (!r.is_mastered) cur.fail += 1;
      indicatorFailMap.set(r.indicator_id, cur);
    }

    const weakestIndicators = db.indicators
      .map((ind) => {
        const stat = indicatorFailMap.get(ind.id) || { fail: 0, total: 0 };
        const pct = stat.total > 0 ? Math.round((stat.fail / stat.total) * 100) : 0;
        return {
          id: ind.id,
          code: ind.code,
          description: ind.description,
          domain: ind.domain === 'literasi_membaca' ? 'Literasi Membaca' : 'Numerasi',
          failCount: stat.fail,
          totalCount: stat.total,
          failPct: pct,
        };
      })
      .filter((item) => item.failCount > 0)
      .sort((a, b) => b.failPct - a.failPct || b.failCount - a.failCount)
      .slice(0, 6);

    const recentAttempts = [...submittedAttempts]
      .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''))
      .slice(0, 5);

    const recentMissions = [...completedMissions]
      .sort((a, b) => (b.completed_at || '').localeCompare(a.completed_at || ''))
      .slice(0, 5);

    return {
      totalStudents: students.length,
      activeStudents: activeStudents.length,
      activeAssessments: activeAssessments.length,
      submittedCount: submittedAttempts.length,
      completedMissionsCount: completedMissions.length,
      avgTotal,
      avgLit,
      avgNum,
      weakestIndicators,
      recentAttempts,
      recentMissions,
    };
  }, [db]);

  const userMap = useMemo(() => new Map(db.users.map((u) => [u.id, u])), [db.users]);
  const assessMap = useMemo(() => new Map(db.assessments.map((a) => [a.id, a])), [db.assessments]);
  const missionMap = useMemo(() => new Map(db.missions.map((m) => [m.id, m])), [db.missions]);

  const domainChartData = [
    { name: 'Literasi Membaca', rataRata: stats.avgLit },
    { name: 'Numerasi', rataRata: stats.avgNum },
    { name: 'Skor Total', rataRata: stats.avgTotal },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <section aria-label="Statistik utama" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Siswa Terdaftar</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {stats.totalStudents}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            {stats.activeStudents} aktif · {stats.totalStudents - stats.activeStudents} nonaktif
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Paket Asesmen Aktif</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {stats.activeAssessments}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Dari {db.assessments.length} paket tersimpan
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Total Pengerjaan Asesmen</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {stats.submittedCount}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Rata-rata skor {stats.avgTotal}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Misi Latihan Selesai</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {stats.completedMissionsCount}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            {db.missions.filter((m) => m.status === 'published').length} misi dipublikasikan
          </p>
        </div>
      </section>

      {/* Main Analytics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weakest Indicators */}
        <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Indikator Paling Banyak Belum Tuntas
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Persentase siswa dengan skor di bawah batas penguasaan pada asesmen terkirim
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateGuru('laporan')}
              className="flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0"
            >
              <span>Lihat Laporan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {stats.weakestIndicators.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Belum ada data indikator belum tuntas.
            </div>
          ) : (
            <div className="space-y-4">
              {stats.weakestIndicators.map((ind) => (
                <div key={ind.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-slate-900 mr-2">
                        {ind.code}
                      </span>
                      <span className="text-xs text-slate-500">{ind.domain}</span>
                      <p className="text-sm text-slate-700 truncate mt-0.5">{ind.description}</p>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
                      {ind.failCount}/{ind.totalCount} siswa ({ind.failPct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-600 transition-all duration-300"
                      style={{ width: `${ind.failPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Domain Averages Chart */}
        <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Rata-Rata Skor per Domain
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Perbandingan capaian Literasi Membaca dan Numerasi seluruh siswa
            </p>
          </div>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainChartData} margin={{ top: 10, right: 12, left: -16, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => [`${v ?? 0}`, 'Rata-rata']}
                  contentStyle={{
                    borderRadius: '8px',
                    borderColor: '#CBD5E1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="rataRata" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Recent Activity Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Pengerjaan Asesmen Terbaru
            </h2>
            <button
              type="button"
              onClick={() => navigateGuru('asesmen')}
              className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
            >
              Kelola Paket
            </button>
          </div>
          {stats.recentAttempts.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">Belum ada pengerjaan asesmen.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentAttempts.map((att) => {
                const student = userMap.get(att.user_id);
                const assess = assessMap.get(att.assessment_id);
                return (
                  <li
                    key={att.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {student?.name || 'Siswa'}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {student?.class_name} · {assess?.type === 'posttest' ? 'Posttest' : 'Pretest'} ·{' '}
                        {formatIndonesianDateTime(att.submitted_at)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                        {att.total_score}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500">
                        L {att.literacy_score} · N {att.numeracy_score}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Aktivitas Latihan Adaptif
            </h2>
            <button
              type="button"
              onClick={() => navigateGuru('misi')}
              className="text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap"
            >
              Kelola Misi
            </button>
          </div>
          {stats.recentMissions.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">Belum ada misi yang diselesaikan.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.recentMissions.map((ma) => {
                const student = userMap.get(ma.user_id);
                const mission = missionMap.get(ma.mission_id);
                const pass = ma.score >= 70;
                return (
                  <li
                    key={ma.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {student?.name || 'Siswa'}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {mission?.title || 'Misi Latihan'} · {formatIndonesianDateTime(ma.completed_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {pass ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-700" />
                      )}
                      <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                        {ma.score}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
