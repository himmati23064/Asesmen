import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  calculateNGain,
  getDomainLabel,
  getRecommendedMissionsForStudent,
} from '../../utils/scoring';
import { formatIndonesianDate, safeCsvCell } from '../../utils/security';

export function LaporanGuru() {
  const { db, pushToast } = useApp();
  const [classFilter, setClassFilter] = useState<'all' | 'XI TKJ 1' | 'XI TKJ 2'>('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const indMap = useMemo(() => new Map(db.indicators.map((i) => [i.id, i])), [db.indicators]);
  const missionMap = useMemo(() => new Map(db.missions.map((m) => [m.id, m])), [db.missions]);

  const rows = useMemo(() => {
    const preIds = new Set(db.assessments.filter((a) => a.type === 'diagnostik').map((a) => a.id));
    const postIds = new Set(db.assessments.filter((a) => a.type === 'posttest').map((a) => a.id));

    return db.users
      .filter((u) => u.role === 'siswa')
      .filter((u) => (classFilter === 'all' ? true : u.class_name === classFilter))
      .map((student) => {
        const submitted = db.assessment_attempts
          .filter((a) => a.user_id === student.id && a.status === 'submitted')
          .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));
        const latestPre = submitted.find((a) => preIds.has(a.assessment_id)) || null;
        const latestPost = submitted.find((a) => postIds.has(a.assessment_id)) || null;

        const indRes = latestPre
          ? db.indicator_results.filter((r) => r.attempt_id === latestPre.id)
          : [];
        const masteredCount = indRes.filter((r) => r.is_mastered).length;
        const weakCount = indRes.filter((r) => !r.is_mastered).length;

        const { recommended } = getRecommendedMissionsForStudent(
          student.id,
          db.assessments,
          db.assessment_attempts,
          db.indicator_results,
          db.missions
        );

        const missionAttempts = db.mission_attempts.filter(
          (ma) => ma.user_id === student.id && ma.status === 'completed'
        );
        const completedMissionIds = new Set(missionAttempts.map((ma) => ma.mission_id));
        const totalPoints = missionAttempts.reduce((sum, ma) => sum + ma.points_earned, 0);

        const ngain = calculateNGain(
          latestPre ? latestPre.total_score : null,
          latestPost ? latestPost.total_score : null
        );

        return {
          student,
          latestPre,
          latestPost,
          indRes,
          masteredCount,
          weakCount,
          recommended,
          missionAttempts,
          completedMissionsCount: completedMissionIds.size,
          totalPoints,
          ngain,
        };
      })
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [db, classFilter]);

  const classSummary = useMemo(() => {
    const withPre = rows.filter((r) => r.latestPre !== null);
    const withPost = rows.filter((r) => r.latestPost !== null);
    const avgPre =
      withPre.length > 0
        ? Math.round(
            (withPre.reduce((s, r) => s + (r.latestPre?.total_score || 0), 0) / withPre.length) * 10
          ) / 10
        : 0;
    const avgLit =
      withPre.length > 0
        ? Math.round(
            (withPre.reduce((s, r) => s + (r.latestPre?.literacy_score || 0), 0) / withPre.length) *
              10
          ) / 10
        : 0;
    const avgNum =
      withPre.length > 0
        ? Math.round(
            (withPre.reduce((s, r) => s + (r.latestPre?.numeracy_score || 0), 0) / withPre.length) *
              10
          ) / 10
        : 0;
    const avgPost =
      withPost.length > 0
        ? Math.round(
            (withPost.reduce((s, r) => s + (r.latestPost?.total_score || 0), 0) / withPost.length) *
              10
          ) / 10
        : null;
    return {
      totalStudents: rows.length,
      testedCount: withPre.length,
      avgPre,
      avgLit,
      avgNum,
      avgPost,
    };
  }, [rows]);

  const handleExportCsv = () => {
    const header = [
      'NIS/NISN',
      'Nama Siswa',
      'Kelas',
      'Status Akun',
      'Skor Pretest Total',
      'Literasi Membaca (Pre)',
      'Numerasi (Pre)',
      'Skor Posttest Total',
      'N-Gain',
      'Kategori N-Gain',
      'Indikator Tuntas',
      'Indikator Perlu Diperkuat',
      'Rekomendasi Misi',
      'Misi Selesai',
      'Total Poin',
    ];
    const body = rows.map((r) => [
      r.student.nis_nisn || '',
      r.student.name,
      r.student.class_name || '',
      r.student.is_active ? 'Aktif' : 'Nonaktif',
      r.latestPre ? r.latestPre.total_score : '',
      r.latestPre ? r.latestPre.literacy_score : '',
      r.latestPre ? r.latestPre.numeracy_score : '',
      r.latestPost ? r.latestPost.total_score : '',
      r.ngain.value !== null ? r.ngain.value : '',
      r.ngain.category,
      r.masteredCount,
      r.weakCount,
      r.recommended.map((m) => m.title).join('; '),
      r.completedMissionsCount,
      r.totalPoints,
    ]);
    const csvLines = [header, ...body].map((line) => line.map(safeCsvCell).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-routing-diag-${classFilter === 'all' ? 'semua-kelas' : classFilter.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('success', 'Laporan CSV diunduh', 'Siap diolah menggunakan Excel atau SPSS.');
  };

  const detailRow = rows.find((r) => r.student.id === selectedUserId) || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(['all', 'XI TKJ 1', 'XI TKJ 2'] as const).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setClassFilter(cls)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                classFilter === cls
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cls === 'all' ? 'Semua Kelas' : cls}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Ekspor CSV (Excel / SPSS)</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Partisipasi Pretest</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {classSummary.testedCount} / {classSummary.totalStudents}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Rata-Rata Total Pretest</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {classSummary.avgPre}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Literasi vs Numerasi</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {classSummary.avgLit} / {classSummary.avgNum}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">Rata-Rata Posttest</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {classSummary.avgPost !== null ? classSummary.avgPost : '-'}
          </p>
        </div>
      </div>

      {/* Student Recap Table */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3">Siswa</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Pretest</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Literasi</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Numerasi</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Posttest</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">N-Gain</th>
                <th className="px-4 py-3 whitespace-nowrap">Indikator</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Misi</th>
                <th className="px-5 py-3 text-right">Rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.student.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <p className="font-medium text-slate-900">{r.student.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {r.student.class_name} · {r.student.nis_nisn}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {r.latestPre ? r.latestPre.total_score : '-'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-blue-800">
                    {r.latestPre ? r.latestPre.literacy_score : '-'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-teal-800">
                    {r.latestPre ? r.latestPre.numeracy_score : '-'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-900">
                    {r.latestPost ? r.latestPost.total_score : '-'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-xs">
                    {r.ngain.value !== null ? (
                      <span className="font-semibold text-slate-900">
                        {r.ngain.value} ({r.ngain.category})
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs font-mono tabular-nums">
                    {r.latestPre ? (
                      <span>
                        <span className="text-emerald-700 font-semibold">{r.masteredCount} tuntas</span>
                        {' · '}
                        <span className="text-red-700 font-semibold">{r.weakCount} kurang</span>
                      </span>
                    ) : (
                      <span className="text-slate-400">Belum tes</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                    {r.completedMissionsCount} / {Math.max(r.recommended.length, r.completedMissionsCount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedUserId(r.student.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drill-down Modal */}
      {detailRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {detailRow.student.name}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {detailRow.student.class_name} · NIS {detailRow.student.nis_nisn} · Poin{' '}
                  {detailRow.totalPoints}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {!detailRow.latestPre ? (
                <p className="text-sm text-slate-600">
                  Siswa ini belum menyelesaikan asesmen diagnostik.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                      <p className="text-xs text-slate-500">Skor Total</p>
                      <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                        {detailRow.latestPre.total_score}
                      </p>
                    </div>
                    <div className="rounded-lg bg-blue-50/70 border border-blue-200 p-3.5">
                      <p className="text-xs text-blue-800">Literasi Membaca</p>
                      <p className="font-mono tabular-nums text-2xl font-bold text-blue-900">
                        {detailRow.latestPre.literacy_score}
                      </p>
                    </div>
                    <div className="rounded-lg bg-teal-50/70 border border-teal-200 p-3.5">
                      <p className="text-xs text-teal-800">Numerasi</p>
                      <p className="font-mono tabular-nums text-2xl font-bold text-teal-900">
                        {detailRow.latestPre.numeracy_score}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900 mb-3">
                      Peta Penguasaan Indikator
                    </h4>
                    <div className="rounded-lg border border-slate-200 divide-y divide-slate-100">
                      {detailRow.indRes.map((ir) => {
                        const ind = indMap.get(ir.indicator_id);
                        return (
                          <div key={ir.id} className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs">
                            <div className="min-w-0">
                              <span className="font-mono font-semibold text-slate-900 mr-2">
                                {ind?.code}
                              </span>
                              <span className="text-slate-500">
                                {ind ? getDomainLabel(ind.domain) : ''}
                              </span>
                              <p className="text-slate-700 truncate mt-0.5">{ind?.description}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono tabular-nums font-semibold text-slate-900">
                                {ir.score} ({ir.correct_count}/{ir.total_count})
                              </span>
                              {ir.is_mastered ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 w-28 justify-end">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Tuntas
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-semibold text-red-700 w-28 justify-end">
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  Perlu Diperkuat
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-display text-sm font-bold text-slate-900 mb-2">
                        Rekomendasi Latihan Adaptif
                      </h4>
                      {detailRow.recommended.length === 0 ? (
                        <p className="text-xs text-slate-500">Semua indikator sudah tuntas.</p>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-slate-700">
                          {detailRow.recommended.map((m) => (
                            <li key={m.id} className="rounded-lg border border-slate-200 px-3 py-2">
                              {m.title}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-slate-900 mb-2">
                        Riwayat Misi Selesai
                      </h4>
                      {detailRow.missionAttempts.length === 0 ? (
                        <p className="text-xs text-slate-500">Belum ada misi yang diselesaikan.</p>
                      ) : (
                        <ul className="space-y-1.5 text-xs">
                          {detailRow.missionAttempts.map((ma) => (
                            <li
                              key={ma.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-900 truncate">
                                  {missionMap.get(ma.mission_id)?.title || 'Misi'}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {formatIndonesianDate(ma.completed_at)}
                                </p>
                              </div>
                              <span className="font-mono tabular-nums font-semibold text-emerald-700 shrink-0">
                                {ma.score} (+{ma.points_earned} poin)
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
