import { useMemo } from 'react';
import { Award, CheckCircle2, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  calculateStudentGamification,
  getDomainLabel,
  getRecommendedMissionsForStudent,
} from '../../utils/scoring';
import { formatIndonesianDateTime } from '../../utils/security';

export function ProgresSiswa() {
  const { db, currentUser, navigateSiswa } = useApp();

  const data = useMemo(() => {
    if (!currentUser) return null;
    const { recommended } = getRecommendedMissionsForStudent(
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

    const history = db.mission_attempts
      .filter((ma) => ma.user_id === currentUser.id && ma.status === 'completed')
      .sort((a, b) => (b.completed_at || '').localeCompare(a.completed_at || ''));

    const missionMap = new Map(db.missions.map((m) => [m.id, m]));
    const indMap = new Map(db.indicators.map((i) => [i.id, i]));

    const trainedIndicatorIds = Array.from(
      new Set(
        history
          .map((h) => missionMap.get(h.mission_id)?.indicator_id)
          .filter((id): id is string => Boolean(id))
      )
    );

    return { gamification, history, missionMap, indMap, trainedIndicatorIds, recommended };
  }, [db, currentUser]);

  if (!data) return null;
  const { gamification, history, missionMap, indMap, trainedIndicatorIds } = data;

  return (
    <div className="space-y-8">
      {/* Gamification Progress Summary */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-blue-700" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Level Saat Ini</p>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Level {gamification.level} · {gamification.levelLabel}
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6 text-left sm:text-right">
            <div>
              <p className="text-xs text-slate-500">Total Poin</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-slate-900">
                {gamification.totalPoints}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Misi Selesai</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-emerald-700">
                {gamification.completedMissionsCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Capaian</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-blue-700">
                {gamification.completionPct}%
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Progres menuju Level {gamification.level + 1}</span>
            <span className="font-mono tabular-nums">
              {gamification.totalPoints} / {gamification.nextLevelPoints} poin
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-700 transition-all duration-300"
              style={{ width: `${gamification.levelProgressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Indicators Trained */}
      <section className="space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Indikator yang Sudah Dilatih
        </h3>
        {trainedIndicatorIds.length === 0 ? (
          <div className="rounded-xl bg-white border border-slate-200 p-8 text-center space-y-2">
            <Compass className="w-7 h-7 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-600">Belum ada indikator yang dilatih melalui misi.</p>
            <button
              type="button"
              onClick={() => navigateSiswa('misi_list')}
              className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg"
            >
              Mulai Misi Latihan
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {trainedIndicatorIds.map((id) => {
              const ind = indMap.get(id);
              if (!ind) return null;
              return (
                <div
                  key={id}
                  className="rounded-xl bg-white border border-slate-200 p-4 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-mono font-semibold text-slate-900">
                      {ind.code} · {getDomainLabel(ind.domain)}
                    </p>
                    <p className="text-sm text-slate-700 mt-0.5 leading-snug">{ind.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Mission History */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-display text-base font-bold text-slate-900">
            Riwayat Penyelesaian Misi
          </h3>
        </div>
        {history.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">Belum ada riwayat misi selesai.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3">Misi</th>
                  <th className="px-6 py-3">Indikator</th>
                  <th className="px-6 py-3">Tanggal Selesai</th>
                  <th className="px-6 py-3 text-right">Skor</th>
                  <th className="px-6 py-3 text-right">Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h) => {
                  const mission = missionMap.get(h.mission_id);
                  const ind = mission ? indMap.get(mission.indicator_id) : null;
                  return (
                    <tr key={h.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                        {mission?.title || 'Misi Latihan'}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {ind?.code || '-'}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatIndonesianDateTime(h.completed_at)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {h.score}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-blue-700">
                        +{h.points_earned}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
