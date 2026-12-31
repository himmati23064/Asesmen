import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDomainLabel, getRecommendedMissionsForStudent } from '../../utils/scoring';

export function MisiList() {
  const { db, currentUser, navigateSiswa } = useApp();
  const [tab, setTab] = useState<'recommended' | 'all'>('recommended');

  const data = useMemo(() => {
    if (!currentUser) return null;
    const { recommended, latestAttempt } = getRecommendedMissionsForStudent(
      currentUser.id,
      db.assessments,
      db.assessment_attempts,
      db.indicator_results,
      db.missions
    );
    const allPublished = db.missions
      .filter((m) => m.status === 'published')
      .sort((a, b) => a.level_order - b.level_order);

    const bestScoreMap = new Map<string, number>();
    for (const ma of db.mission_attempts) {
      if (ma.user_id === currentUser.id && ma.status === 'completed') {
        const cur = bestScoreMap.get(ma.mission_id) ?? -1;
        if (ma.score > cur) bestScoreMap.set(ma.mission_id, ma.score);
      }
    }
    const indMap = new Map(db.indicators.map((i) => [i.id, i]));
    return { recommended, allPublished, latestAttempt, bestScoreMap, indMap };
  }, [db, currentUser]);

  if (!data) return null;

  const list = tab === 'recommended' ? data.recommended : data.allPublished;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setTab('recommended')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'recommended'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rekomendasi Saya ({data.recommended.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Misi ({data.allPublished.length})
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Setiap misi disusun berurutan dari tingkat <span className="font-semibold text-slate-700">Knowing</span> ke{' '}
          <span className="font-semibold text-slate-700">Applying</span>
        </p>
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center space-y-2">
          <Compass className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-display text-base font-bold text-slate-900">
            {tab === 'recommended' && !data.latestAttempt
              ? 'Kerjakan asesmen diagnostik terlebih dahulu'
              : 'Belum ada misi rekomendasi yang belum tuntas'}
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {tab === 'recommended' && !data.latestAttempt
              ? 'Rekomendasi misi adaptif akan dibuat otomatis dari indikator yang skornya belum mencapai batas penguasaan.'
              : 'Buka tab Semua Misi apabila Anda ingin mengulang latihan kasus jaringan lainnya.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((m) => {
            const ind = data.indMap.get(m.indicator_id);
            const bestScore = data.bestScoreMap.get(m.id);
            const qCount = db.mission_questions.filter((mq) => mq.mission_id === m.id).length;
            const isRecommended = data.recommended.some((rec) => rec.id === m.id);

            return (
              <div
                key={m.id}
                className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900">
                      {ind?.code} · {ind ? getDomainLabel(ind.domain) : ''}
                    </span>
                    {bestScore !== undefined ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesai · {bestScore}
                      </span>
                    ) : isRecommended ? (
                      <span className="font-semibold text-amber-800">Perlu Dilatih</span>
                    ) : (
                      <span className="text-slate-400">Opsional</span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{m.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{m.scenario}</p>
                  <p className="text-xs font-mono tabular-nums text-slate-500 pt-1">
                    {qCount} soal bertahap (Knowing → Applying) · +{m.points_reward} poin
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigateSiswa('misi_runner', { missionId: m.id })}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{bestScore !== undefined ? 'Latih Ulang' : 'Mulai Misi'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
