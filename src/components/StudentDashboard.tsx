import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  GitCompare,
  LogOut,
  Map,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { AssessmentRecord, CareerProfile, LearningRoadmap } from '../types/career.ts';
import { downloadCareerReportPdf } from '../utils/pdfReport.ts';
import type { AppView } from './Navbar.tsx';

interface StudentDashboardProps {
  onNavigate: (view: AppView) => void;
  onOpenAssessmentReport: (record: AssessmentRecord) => void;
  onOpenRoadmap: (roadmap: LearningRoadmap) => void;
  onGenerateRoadmap: (career: CareerProfile) => void;
  compareList: CareerProfile[];
  onToggleCompare: (career: CareerProfile) => void;
  onOpenCompare: () => void;
}

type DashboardTab = 'overview' | 'saved' | 'roadmaps' | 'assessments';

export function StudentDashboard({
  onNavigate,
  onOpenAssessmentReport,
  onOpenRoadmap,
  onGenerateRoadmap,
  compareList,
  onToggleCompare,
  onOpenCompare,
}: StudentDashboardProps) {
  const {
    firebaseUser,
    authReady,
    loadingData,
    profile,
    assessments,
    savedCareers,
    roadmaps,
    setAuthModalOpen,
    signOut,
    updateProfile,
    toggleSavedCareer,
    deleteUserRoadmap,
  } = useAuth();

  const [tab, setTab] = useState<DashboardTab>('overview');
  const [formState, setFormState] = useState({
    fullName: '',
    educationLevel: '',
    targetCareer: '',
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      setFormState({
        fullName: profile.fullName || '',
        educationLevel: profile.educationLevel || '',
        targetCareer: profile.targetCareer || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  if (!authReady || loadingData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-56" />
          <div className="h-4 bg-slate-100 rounded w-96" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="h-28 bg-slate-100 rounded-xl" />
            <div className="h-28 bg-slate-100 rounded-xl" />
            <div className="h-28 bg-slate-100 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <User className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Student Dashboard</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Sign in to access your saved careers, assessment history, PDF reports, and step-by-step learning roadmap progress.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all"
          >
            Sign In / Register Student Account
          </button>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    setSavingProfile(true);
    try {
      await updateProfile(formState);
      setProfileFeedback({ type: 'success', text: 'Student profile updated.' });
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const totalMilestonesAll = roadmaps.reduce(
    (sum, r) => sum + r.stages.reduce((s, st) => s + st.items.length, 0),
    0
  );
  const completedMilestonesAll = roadmaps.reduce(
    (sum, r) => sum + (r.completedMilestoneIds?.length || 0),
    0
  );
  const avgProgress =
    totalMilestonesAll > 0 ? Math.round((completedMilestonesAll / totalMilestonesAll) * 100) : 0;

  const roadmapMap: Record<string, LearningRoadmap> = {};
  roadmaps.forEach((r) => {
    roadmapMap[r.careerName] = r;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Bar Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-indigo-700">Student Workspace</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Welcome back, {profile?.fullName || firebaseUser.displayName || 'Student'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {profile?.email || firebaseUser.email}
            {profile?.educationLevel ? ` · ${profile.educationLevel}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all whitespace-nowrap"
          >
            <span>New Assessment</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Completed Assessments</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {assessments.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Saved Favorite Careers</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {savedCareers.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Active Learning Roadmaps</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {roadmaps.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Roadmap Milestones Done</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-blue-700 mt-1">
            {avgProgress}%
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mt-8 border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        {(
          [
            { id: 'overview', label: 'Profile & Settings' },
            { id: 'saved', label: `Saved Careers (${savedCareers.length})` },
            { id: 'roadmaps', label: `Learning Roadmaps (${roadmaps.length})` },
            { id: 'assessments', label: `Assessment History (${assessments.length})` },
          ] as Array<{ id: DashboardTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleProfileSave}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">Student Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={formState.fullName}
                    onChange={(e) => setFormState((s) => ({ ...s, fullName: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="prof-edu" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Current Education Level
                  </label>
                  <input
                    id="prof-edu"
                    type="text"
                    value={formState.educationLevel}
                    onChange={(e) => setFormState((s) => ({ ...s, educationLevel: e.target.value }))}
                    placeholder="e.g., B.Tech Computer Science (2nd Year)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-target" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Primary Target Career
                </label>
                <input
                  id="prof-target"
                  type="text"
                  value={formState.targetCareer}
                  onChange={(e) => setFormState((s) => ({ ...s, targetCareer: e.target.value }))}
                  placeholder="e.g., Machine Learning Engineer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label htmlFor="prof-bio" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Goals & Learning Notes
                </label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  value={formState.bio}
                  onChange={(e) => setFormState((s) => ({ ...s, bio: e.target.value }))}
                  placeholder="Write down your short-term learning objectives or exam targets..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {profileFeedback && (
                <div
                  role="status"
                  className={`p-3 rounded-lg text-xs font-medium ${
                    profileFeedback.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-700'
                  }`}
                >
                  {profileFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Continue building momentum on your career exploration.
                </p>
                <div className="mt-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('assessment')}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Start AI Assessment</p>
                      <p className="text-xs text-slate-500">Get fresh Top-5 personalized matches</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Explore 8 Career Fields</p>
                      <p className="text-xs text-slate-500">Compare salaries, skills, and growth</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('advisor')}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Ask AI Career Advisor</p>
                      <p className="text-xs text-slate-500">Get beginner-friendly answers anytime</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'saved' && (
          <div>
            {compareList.length >= 2 && (
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={onOpenCompare}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                >
                  <GitCompare className="w-4 h-4" aria-hidden="true" />
                  <span>Compare Selected ({compareList.length})</span>
                </button>
              </div>
            )}

            {savedCareers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-base font-bold text-slate-900">No saved careers yet</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Save roles from your AI assessment or Career Explorer to compare and build roadmaps.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Explore Careers
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {savedCareers.map((career) => {
                  const compared = compareList.some((c) => c.name === career.name);
                  return (
                    <div
                      key={career.name}
                      className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-indigo-700">{career.category}</p>
                          <button
                            type="button"
                            onClick={() => toggleSavedCareer(career)}
                            aria-label={`Remove ${career.name} from saved careers`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mt-1">{career.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {career.difficultyLevel} · {career.careerGrowthPotential} Growth
                        </p>
                        <p className="text-sm text-slate-600 mt-3 line-clamp-3">
                          {career.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(career)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                            compared
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                              : 'border-slate-200 text-slate-600 hover:border-indigo-300'
                          }`}
                        >
                          {compared ? 'In Compare' : 'Compare'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onGenerateRoadmap(career)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold"
                        >
                          <Map className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Roadmap</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'roadmaps' && (
          <div>
            {roadmaps.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <Map className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-base font-bold text-slate-900">No learning roadmaps yet</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Click &ldquo;Roadmap&rdquo; on any recommended or explored career to generate a personalized 7-stage learning plan.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {roadmaps.map((rm) => {
                  const total = rm.stages.reduce((acc, s) => acc + s.items.length, 0);
                  const done = rm.completedMilestoneIds.length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  return (
                    <div
                      key={rm.id || rm.careerName}
                      className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-indigo-700">
                              {rm.estimatedTimeline}
                            </p>
                            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                              {rm.careerName}
                            </h3>
                          </div>
                          {rm.id && (
                            <button
                              type="button"
                              onClick={() => deleteUserRoadmap(rm.id!)}
                              aria-label={`Delete ${rm.careerName} roadmap`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{rm.overview}</p>

                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-slate-600 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                              <span className="font-mono tabular-nums">
                                {done}/{total} milestones
                              </span>
                            </span>
                            <span className="font-mono font-semibold text-blue-700 tabular-nums">
                              {pct}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-600 to-indigo-600"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => onOpenRoadmap(rm)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                        >
                          <span>Open Checklist & Track Progress</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'assessments' && (
          <div>
            {assessments.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <h3 className="text-base font-bold text-slate-900">No assessment history yet</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Complete the 7-step career assessment to get personalized Top-5 recommendations.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('assessment')}
                  className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Start Assessment
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {assessments.map((record) => (
                  <div
                    key={record.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {new Date(record.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        · {record.answers.educationLevel}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 mt-1">
                        Top Matches: {record.recommendations.map((r) => r.name).join(' · ')}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 max-w-3xl">
                        {record.summaryNote}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          downloadCareerReportPdf({
                            studentName: profile?.fullName || 'Student',
                            answers: record.answers,
                            summaryNote: record.summaryNote,
                            recommendations: record.recommendations,
                            roadmaps: roadmapMap,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAssessmentReport(record)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
                      >
                        <span>View Results</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
