import { Question } from '../types';
import { isSafeImageSrc } from '../utils/security';
import { TopologyDiagram } from './TopologyDiagram';

interface StimulusBlockProps {
  question: Question;
  compact?: boolean;
}

export function StimulusBlock({ question, compact = false }: StimulusBlockProps) {
  const hasImage = question.stimulus_image && isSafeImageSrc(question.stimulus_image);

  return (
    <div className={`space-y-4 ${compact ? 'text-sm' : 'text-[15px]'}`}>
      {question.stimulus_text && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3.5 text-slate-800 leading-relaxed whitespace-pre-line">
          {question.stimulus_text}
        </div>
      )}

      {question.stimulus_diagram && question.stimulus_diagram !== 'none' && (
        <TopologyDiagram preset={question.stimulus_diagram} />
      )}

      {hasImage && (
        <figure className="rounded-lg border border-slate-200 bg-white p-3">
          <img
            src={question.stimulus_image!}
            alt="Gambar stimulus topologi jaringan"
            referrerPolicy="no-referrer"
            className="max-h-72 w-auto mx-auto rounded object-contain"
          />
        </figure>
      )}

      {question.stimulus_table && question.stimulus_table.rows.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          {question.stimulus_table.title && (
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
              {question.stimulus_table.title}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  {question.stimulus_table.headers.map((h, i) => (
                    <th
                      key={i}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-600 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {question.stimulus_table.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/60">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3.5 py-2 text-xs sm:text-[13px] text-slate-800 font-mono tabular-nums whitespace-nowrap"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
