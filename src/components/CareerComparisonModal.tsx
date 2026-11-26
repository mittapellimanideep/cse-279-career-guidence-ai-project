import { ArrowRight, Trash2, X } from 'lucide-react';
import type { CareerProfile } from '../types/career.ts';

interface CareerComparisonModalProps {
  careers: CareerProfile[];
  open: boolean;
  onClose: () => void;
  onRemoveCareer: (careerName: string) => void;
  onGenerateRoadmap: (career: CareerProfile) => void;
}

export function CareerComparisonModal({
  careers,
  open,
  onClose,
  onRemoveCareer,
  onGenerateRoadmap,
}: CareerComparisonModalProps) {
  if (!open || careers.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-6xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="compare-modal-title" className="text-xl font-bold text-slate-900">
              Side-by-Side Career Comparison
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparing {careers.length} career{careers.length > 1 ? 's' : ''} across skills, education, compensation, and long-term outlook
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-auto flex-1 p-6">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 pr-4 text-xs font-semibold text-slate-500 w-44 align-top">
                  Comparison Criteria
                </th>
                {careers.map((career) => (
                  <th key={career.name} className="py-3 px-4 align-top min-w-[220px]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-indigo-600 font-medium">{career.category}</p>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">{career.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveCareer(career.name)}
                        aria-label={`Remove ${career.name} from comparison`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">Overview</td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 text-slate-600 align-top leading-relaxed">
                    {c.description}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">Difficulty Level</td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 font-semibold text-slate-900 align-top">
                    {c.difficultyLevel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">Growth Potential</td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 font-semibold text-blue-700 align-top">
                    {c.careerGrowthPotential}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">
                  Educational Qualifications
                </td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 text-slate-600 align-top leading-relaxed">
                    {c.educationalQualifications}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">Required Skills</td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 text-slate-700 align-top">
                    <ul className="space-y-1">
                      {c.requiredSkills.map((skill) => (
                        <li key={skill} className="text-xs text-slate-700">
                          • {skill}
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">
                  Expected Salary Ranges
                </td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 align-top">
                    <div className="space-y-2">
                      {c.salaryRanges.map((sal, i) => (
                        <div key={i} className="text-xs">
                          <span className="text-slate-500">
                            {sal.country} · {sal.level}:{' '}
                          </span>
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {sal.range}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">
                  Future Opportunities
                </td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 text-slate-600 align-top leading-relaxed">
                    {c.futureOpportunities}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-slate-700 align-top">Learning Path</td>
                {careers.map((c) => (
                  <td key={c.name} className="py-4 px-4 align-top">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGenerateRoadmap(c);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-colors whitespace-nowrap"
                    >
                      <span>Generate Roadmap</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
