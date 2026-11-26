import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  GitCompare,
  Map,
  Search,
  X,
} from 'lucide-react';
import { CAREER_CATEGORIES, CAREERS_CATALOG } from '../data/careersCatalog.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { CareerCategoryId, CareerProfile } from '../types/career.ts';

interface CareerExplorerProps {
  selectedCategory: CareerCategoryId | 'all';
  onSelectCategory: (cat: CareerCategoryId | 'all') => void;
  compareList: CareerProfile[];
  onToggleCompare: (career: CareerProfile) => void;
  onOpenCompare: () => void;
  onGenerateRoadmap: (career: CareerProfile) => void;
}

export function CareerExplorer({
  selectedCategory,
  onSelectCategory,
  compareList,
  onToggleCompare,
  onOpenCompare,
  onGenerateRoadmap,
}: CareerExplorerProps) {
  const { isCareerSaved, toggleSavedCareer } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [activeCareer, setActiveCareer] = useState<CareerProfile | null>(null);

  const activeCategoryMeta = useMemo(
    () => CAREER_CATEGORIES.find((c) => c.id === selectedCategory) || null,
    [selectedCategory]
  );

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAREERS_CATALOG.filter((career) => {
      if (selectedCategory !== 'all' && career.categoryId !== selectedCategory) {
        return false;
      }
      if (difficultyFilter !== 'all' && career.difficultyLevel !== difficultyFilter) {
        return false;
      }
      if (q) {
        const hay = `${career.name} ${career.category} ${career.description} ${career.requiredSkills.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [selectedCategory, difficultyFilter, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <p className="text-sm font-semibold text-indigo-700">Career Exploration Directory</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Explore Careers Across 8 Industries
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Browse detailed career pathways, salary ranges, educational prerequisites, and generate a personalized 7-stage learning roadmap for any role.
          </p>
        </div>

        {compareList.length > 0 && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-sm whitespace-nowrap shrink-0"
          >
            <GitCompare className="w-4 h-4" aria-hidden="true" />
            <span>Compare Selected ({compareList.length}/3)</span>
          </button>
        )}
      </div>

      {/* Category Filter Bar */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400'
          }`}
        >
          All Categories ({CAREERS_CATALOG.length})
        </button>
        {CAREER_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Category Overview Banner when filtered */}
      {activeCategoryMeta && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50/80 via-white to-indigo-50/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{activeCategoryMeta.name}</h2>
            <p className="text-sm text-slate-700 mt-1">{activeCategoryMeta.shortDesc}</p>
            <p className="text-xs font-medium text-indigo-700 mt-2">
              Industry Outlook: {activeCategoryMeta.outlook}
            </p>
          </div>
          <img
            src={activeCategoryMeta.image}
            alt={activeCategoryMeta.name}
            referrerPolicy="no-referrer"
            className="w-full sm:w-44 h-28 object-cover rounded-xl border border-slate-200 shrink-0"
          />
        </div>
      )}

      {/* Search & Difficulty Controls */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by role, skill (e.g., Python, Figma, UPSC, MBBS)..."
            aria-label="Search careers"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty level"
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="all">All Difficulty Levels</option>
          <option value="Beginner Friendly">Beginner Friendly</option>
          <option value="Moderate">Moderate</option>
          <option value="Challenging">Challenging</option>
          <option value="Highly Competitive">Highly Competitive</option>
        </select>
      </div>

      {/* Careers Grid */}
      {filteredCareers.length === 0 ? (
        <div className="mt-10 bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No matching careers found</p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing your search filter or switching to All Categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setDifficultyFilter('all');
              onSelectCategory('all');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCareers.map((career) => {
            const saved = isCareerSaved(career.name);
            const compared = compareList.some((c) => c.name === career.name);

            return (
              <article
                key={career.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-indigo-700">{career.category}</p>
                    <button
                      type="button"
                      onClick={() => toggleSavedCareer(career)}
                      aria-label={saved ? `Remove ${career.name} from saved` : `Save ${career.name}`}
                      className={`p-1.5 rounded-lg transition-colors ${
                        saved
                          ? 'text-blue-700 bg-blue-50'
                          : 'text-slate-400 hover:text-blue-700 hover:bg-slate-100'
                      }`}
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mt-1">{career.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {career.difficultyLevel} · {career.careerGrowthPotential} Growth
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed line-clamp-3">
                    {career.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Key Skills</p>
                    <p className="text-xs text-slate-800 mt-1 line-clamp-2">
                      {career.requiredSkills.slice(0, 4).join(' · ')}
                    </p>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs text-slate-500 font-medium">Entry Salary Snapshot</p>
                    <p className="text-xs font-mono tabular-nums text-slate-900 font-semibold mt-0.5">
                      {career.salaryRanges[0]?.country}: {career.salaryRanges[0]?.range}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCareer(career)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                  >
                    <span>Full Details</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCompare(career)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        compared
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                          : 'border-slate-200 text-slate-600 hover:border-indigo-300'
                      }`}
                    >
                      {compared ? 'Comparing' : 'Compare'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onGenerateRoadmap(career)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold hover:from-blue-700 hover:to-indigo-700 transition-colors"
                    >
                      <Map className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Roadmap</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Career Detail Modal */}
      {activeCareer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-detail-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-indigo-700">{activeCareer.category}</p>
                <h2 id="career-detail-title" className="text-2xl font-bold text-slate-900 mt-1">
                  {activeCareer.name}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Difficulty: {activeCareer.difficultyLevel} · Career Growth:{' '}
                  {activeCareer.careerGrowthPotential}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCareer(null)}
                aria-label="Close career details"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div>
                <h3 className="text-xs font-semibold text-slate-500">Description</h3>
                <p className="text-slate-700 mt-1 leading-relaxed">{activeCareer.description}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500">Required Skills</h3>
                <p className="text-slate-900 font-medium mt-1">
                  {activeCareer.requiredSkills.join(' · ')}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500">Educational Qualifications</h3>
                <p className="text-slate-700 mt-1 leading-relaxed">
                  {activeCareer.educationalQualifications}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-2">
                  Expected Salary Range (by Country & Experience)
                </h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {activeCareer.salaryRanges.map((sal, i) => (
                    <div
                      key={i}
                      className="px-4 py-2.5 bg-slate-50 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-600">
                        {sal.country} · {sal.level}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {sal.range}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500">Future Opportunities</h3>
                <p className="text-slate-700 mt-1 leading-relaxed">
                  {activeCareer.futureOpportunities}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleSavedCareer(activeCareer)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-blue-400"
              >
                {isCareerSaved(activeCareer.name) ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <span>Saved to Favorites</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                    <span>Save Career</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const chosen = activeCareer;
                  setActiveCareer(null);
                  onGenerateRoadmap(chosen);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold hover:from-blue-700 hover:to-indigo-700"
              >
                <Map className="w-4 h-4" aria-hidden="true" />
                <span>Generate Personalized Learning Roadmap</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
