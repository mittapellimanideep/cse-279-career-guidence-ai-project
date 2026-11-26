import { Check, CheckCircle2, Circle, Clock, Loader2, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { LearningRoadmap } from '../types/career.ts';

interface RoadmapDrawerProps {
  roadmap: LearningRoadmap | null;
  loading: boolean;
  error: string | null;
  targetCareerName: string;
  open: boolean;
  onClose: () => void;
  onLocalToggleMilestone: (milestoneId: string) => void;
  onRetry?: () => void;
}

export function RoadmapDrawer({
  roadmap,
  loading,
  error,
  targetCareerName,
  open,
  onClose,
  onLocalToggleMilestone,
  onRetry,
}: RoadmapDrawerProps) {
  const { firebaseUser, setAuthModalOpen, toggleRoadmapMilestone } = useAuth();

  if (!open) return null;

  const totalMilestones =
    roadmap?.stages.reduce((acc, s) => acc + s.items.length, 0) ?? 0;
  const completedCount = roadmap?.completedMilestoneIds?.length ?? 0;
  const progressPct =
    totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0;

  const handleToggle = (milestoneId: string) => {
    if (!roadmap) return;
    if (roadmap.id && firebaseUser) {
      toggleRoadmapMilestone(roadmap.id, milestoneId);
    } else {
      onLocalToggleMilestone(milestoneId);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roadmap-drawer-title"
    >
      <div className="bg-white w-full max-w-2xl h-full flex flex-col border-l border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-gradient-to-r from-blue-50/70 via-white to-indigo-50/70">
          <div>
            <p className="text-xs font-semibold text-indigo-700">
              7-Stage Personalized Learning Roadmap
            </p>
            <h2 id="roadmap-drawer-title" className="text-xl font-bold text-slate-900 mt-1">
              {roadmap?.careerName || targetCareerName}
            </h2>
            {roadmap && (
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                  <span>{roadmap.estimatedTimeline}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-slate-800">
                  {completedCount} of {totalMilestones} milestones completed ({progressPct}%)
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roadmap panel"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Building your personalized roadmap...
              </h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-sm">
                Mapping beginner skills, essential tools, curated courses, hands-on projects, internships, and interview preparation for {targetCareerName}.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              <p className="font-semibold">Unable to generate roadmap</p>
              <p className="mt-1">{error}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              )}
            </div>
          )}

          {!loading && !error && roadmap && (
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
                  <span>Overall Roadmap Progress</span>
                  <span className="font-mono tabular-nums text-blue-700 font-semibold">
                    {progressPct}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed">{roadmap.overview}</p>
                {!firebaseUser && (
                  <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-600">
                      Sign in to save your milestone progress permanently.
                    </span>
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
                    >
                      Sign In
                    </button>
                  </div>
                )}
              </div>

              {/* 7 Stages */}
              <div className="divide-y divide-slate-200">
                {roadmap.stages.map((stage) => {
                  const stageDone = stage.items.filter((i) =>
                    roadmap.completedMilestoneIds.includes(i.id)
                  ).length;

                  return (
                    <section key={stage.stageKey || stage.stageNumber} className="py-5 first:pt-0">
                      <div className="flex items-baseline justify-between gap-4 mb-2">
                        <h3 className="text-base font-bold text-slate-900">
                          0{stage.stageNumber}. {stage.title}
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                          {stageDone}/{stage.items.length} done
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mb-4">{stage.summary}</p>

                      <div className="space-y-2.5">
                        {stage.items.map((item) => {
                          const isChecked = roadmap.completedMilestoneIds.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleToggle(item.id)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                                isChecked
                                  ? 'bg-blue-50/50 border-blue-200'
                                  : 'bg-white border-slate-200 hover:border-blue-300'
                              }`}
                            >
                              <span className="mt-0.5 shrink-0">
                                {isChecked ? (
                                  <CheckCircle2
                                    className="w-5 h-5 text-blue-600"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="w-5 h-5 text-slate-300"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-sm font-semibold ${
                                    isChecked ? 'line-through text-slate-500' : 'text-slate-900'
                                  }`}
                                >
                                  {item.title}
                                </p>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                  {item.detail}
                                </p>
                                {item.resourceHint && (
                                  <p className="text-xs text-indigo-700 font-medium mt-1.5 flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                                    <span>Resource: {item.resourceHint}</span>
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-500">
            {firebaseUser ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Synced to your student dashboard
              </span>
            ) : (
              'Click any milestone to track your progress'
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
