import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  GitCompare,
  Loader2,
  Map,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type {
  AssessmentInput,
  AssessmentRecord,
  CareerProfile,
  LearningRoadmap,
} from '../types/career.ts';
import { downloadCareerReportPdf } from '../utils/pdfReport.ts';

const EDUCATION_LEVELS = [
  'High School (9th–10th Grade)',
  'Higher Secondary (11th–12th Grade)',
  'Undergraduate — Engineering / Tech (B.Tech / B.E. / BCA)',
  'Undergraduate — Science / Commerce / Arts (B.Sc / B.Com / B.A. / BBA)',
  'Postgraduate / Master’s Student',
  'Recent Graduate / Career Switcher',
];

const SUBJECT_OPTIONS = [
  'Mathematics & Statistics',
  'Computer Science & Coding',
  'Physics & Mechanics',
  'Biology & Chemistry',
  'Economics & Commerce',
  'Business & Accounting',
  'Literature & Writing',
  'Visual Arts & Design',
  'Psychology & Social Sciences',
  'History, Civics & Public Policy',
];

const SKILL_OPTIONS = [
  'Problem Solving & Logical Thinking',
  'Programming & Software Building',
  'Data Analysis & Mathematics',
  'Communication & Public Speaking',
  'Visual Design & Creativity',
  'Leadership & Team Coordination',
  'Research & Technical Writing',
  'Financial Numeracy & Strategy',
  'Empathy & Patient Care',
  'Hands-on Electronics / Hardware',
];

const HOBBY_OPTIONS = [
  'Building Apps, Websites or Games',
  'Exploring AI Tools & Automations',
  'Reading Science or Tech Articles',
  'Sketching, UI Design or Video Editing',
  'Stock Market, Investing or Entrepreneurship',
  'Volunteering & Community Healthcare',
  'Debating, MUN & Current Affairs',
  'Robotics, Drones or Hardware Tinkering',
  'Solving Math & Logic Puzzles',
];

const FIELD_OPTIONS = [
  'Engineering and Technology',
  'Artificial Intelligence and Machine Learning',
  'Medical and Healthcare',
  'Business and Management',
  'Government Jobs',
  'Design and Creativity',
  'Finance and Accounting',
  'Science and Research',
];

const WORK_STYLE_OPTIONS = [
  'Technical (Building systems, software, or engineering products)',
  'Creative (Designing interfaces, storytelling, or visual experiences)',
  'Business (Strategy, leadership, management, or entrepreneurship)',
  'Research-related (Scientific discovery, analysis, or academic depth)',
];

const GOAL_OPTIONS = [
  'High Salary & Rapid Career Growth',
  'Long-Term Stability & Work-Life Balance',
  'Social Impact & Public Service',
  'Entrepreneurship & Building Startups',
  'Global Opportunities & Remote Flexibility',
  'Cutting-Edge Research & Innovation',
];

interface AssessmentWizardProps {
  initialResults?: {
    answers: AssessmentInput;
    summaryNote: string;
    recommendations: CareerProfile[];
  } | null;
  compareList: CareerProfile[];
  onToggleCompare: (career: CareerProfile) => void;
  onOpenCompare: () => void;
  onGenerateRoadmap: (career: CareerProfile, educationLevel?: string, skills?: string[]) => void;
  roadmapsByCareer: Record<string, LearningRoadmap>;
  onAskAdvisorWithContext: (careerName: string) => void;
}

export function AssessmentWizard({
  initialResults,
  compareList,
  onToggleCompare,
  onOpenCompare,
  onGenerateRoadmap,
  roadmapsByCareer,
  onAskAdvisorWithContext,
}: AssessmentWizardProps) {
  const {
    firebaseUser,
    profile,
    authFetch,
    isCareerSaved,
    toggleSavedCareer,
    addAssessmentRecord,
    claimGuestAssessment,
    setAuthModalOpen,
  } = useAuth();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<AssessmentInput>(
    initialResults?.answers || {
      educationLevel: '',
      favoriteSubjects: [],
      strongestSkills: [],
      hobbiesInterests: [],
      interestedFields: [],
      workStylePreferences: [],
      futureGoals: [],
      additionalNotes: '',
    }
  );
  const [customInputs, setCustomInputs] = useState({
    subject: '',
    skill: '',
    hobby: '',
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    answers: AssessmentInput;
    summaryNote: string;
    recommendations: CareerProfile[];
    savedToAccount: boolean;
  } | null>(
    initialResults
      ? {
          ...initialResults,
          savedToAccount: true,
        }
      : null
  );
  const [claiming, setClaiming] = useState(false);

  const steps = [
    { title: 'What is your current education level?', multi: false },
    { title: 'Which subjects do you enjoy the most?', multi: true },
    { title: 'What are your strongest skills?', multi: true },
    { title: 'What are your hobbies and interests?', multi: true },
    { title: 'Which field are you interested in?', multi: true },
    { title: 'Do you prefer technical, creative, business, or research-related work?', multi: true },
    { title: 'What are your future career goals?', multi: true },
  ];

  const toggleArrayItem = (
    key:
      | 'favoriteSubjects'
      | 'strongestSkills'
      | 'hobbiesInterests'
      | 'interestedFields'
      | 'workStylePreferences'
      | 'futureGoals',
    value: string
  ) => {
    setValidationError(null);
    setAnswers((prev) => {
      const list = prev[key];
      const next = list.includes(value) ? list.filter((i) => i !== value) : [...list, value];
      return { ...prev, [key]: next };
    });
  };

  const addCustomItem = (
    key: 'favoriteSubjects' | 'strongestSkills' | 'hobbiesInterests',
    inputKey: 'subject' | 'skill' | 'hobby'
  ) => {
    const val = customInputs[inputKey].trim();
    if (!val) return;
    setAnswers((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key] : [...prev[key], val],
    }));
    setCustomInputs((prev) => ({ ...prev, [inputKey]: '' }));
    setValidationError(null);
  };

  const validateCurrentStep = (): boolean => {
    setValidationError(null);
    if (step === 0 && !answers.educationLevel) {
      setValidationError('Please select your current education level to continue.');
      return false;
    }
    if (step === 1 && answers.favoriteSubjects.length === 0) {
      setValidationError('Please select at least one subject you enjoy.');
      return false;
    }
    if (step === 2 && answers.strongestSkills.length === 0) {
      setValidationError('Please select at least one skill.');
      return false;
    }
    if (step === 3 && answers.hobbiesInterests.length === 0) {
      setValidationError('Please select at least one hobby or interest.');
      return false;
    }
    if (step === 4 && answers.interestedFields.length === 0) {
      setValidationError('Please select at least one career field.');
      return false;
    }
    if (step === 5 && answers.workStylePreferences.length === 0) {
      setValidationError('Please select at least one preferred work style.');
      return false;
    }
    if (step === 6 && answers.futureGoals.length === 0) {
      setValidationError('Please select at least one future career goal.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (step < steps.length - 1) {
      setStep((s) => s + 1);
    } else {
      handleSubmitAssessment();
    }
  };

  const handleSubmitAssessment = async () => {
    if (!validateCurrentStep()) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await authFetch('/api/ai/recommend', {
        method: 'POST',
        body: JSON.stringify(answers),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to generate career recommendations.');
      }

      const nextResults = {
        answers,
        summaryNote: json.summaryNote as string,
        recommendations: json.recommendations as CareerProfile[],
        savedToAccount: Boolean(json.assessmentId),
      };
      setResults(nextResults);

      if (json.assessmentId) {
        const record: AssessmentRecord = {
          id: json.assessmentId,
          answers,
          recommendations: json.recommendations,
          summaryNote: json.summaryNote,
          createdAt: new Date().toISOString(),
        };
        addAssessmentRecord(record);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to analyze assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveGuestAssessment = async () => {
    if (!results) return;
    if (!firebaseUser) {
      setAuthModalOpen(true);
      return;
    }
    setClaiming(true);
    const saved = await claimGuestAssessment(
      results.answers,
      results.recommendations,
      results.summaryNote
    );
    if (saved) {
      setResults((prev) => (prev ? { ...prev, savedToAccount: true } : prev));
    }
    setClaiming(false);
  };

  const handleRetake = () => {
    setResults(null);
    setStep(0);
    setSubmitError(null);
    setValidationError(null);
  };

  // Loading View
  if (submitting) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto mb-5">
            <Loader2 className="w-7 h-7 animate-spin" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Analyzing your academic & career profile...
          </h2>
          <p className="text-sm text-slate-600 mt-3 max-w-md mx-auto leading-relaxed">
            Matching your skills ({answers.strongestSkills.slice(0, 3).join(', ')}) and preferred work styles with global career trajectories, salary benchmarks, and growth projections.
          </p>
        </div>
      </div>
    );
  }

  // Results View
  if (results) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="bg-gradient-to-br from-blue-50 via-white to-indigo-50/80 rounded-2xl border border-slate-200 p-6 sm:p-8 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-indigo-700">
                AI Career Assessment Complete · {results.answers.educationLevel}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
                Your Top 5 Recommended Careers
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
                {results.summaryNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  downloadCareerReportPdf({
                    studentName: profile?.fullName || firebaseUser?.displayName || 'Student',
                    answers: results.answers,
                    summaryNote: results.summaryNote,
                    recommendations: results.recommendations,
                    roadmaps: roadmapsByCareer,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download PDF Report</span>
              </button>

              {compareList.length >= 2 && (
                <button
                  type="button"
                  onClick={onOpenCompare}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-indigo-300 text-indigo-700 hover:bg-indigo-50 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <GitCompare className="w-4 h-4" aria-hidden="true" />
                  <span>Compare ({compareList.length})</span>
                </button>
              )}

              {!results.savedToAccount && (
                <button
                  type="button"
                  disabled={claiming}
                  onClick={handleSaveGuestAssessment}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-blue-400 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  <span>{claiming ? 'Saving...' : 'Save Report to Dashboard'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Retake</span>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {results.recommendations.map((career, index) => {
            const saved = isCareerSaved(career.name);
            const compared = compareList.some((c) => c.name === career.name);
            return (
              <article
                key={career.id || career.name}
                className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="text-indigo-700 font-semibold">
                        Rank 0{index + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{career.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Difficulty: {career.difficultyLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Growth: {career.careerGrowthPotential}</span>
                      {career.matchScore && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums font-semibold text-blue-700">
                            {career.matchScore}% Profile Alignment
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mt-1.5">{career.name}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSavedCareer(career)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        saved
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-300 text-slate-700 hover:border-blue-400'
                      }`}
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Bookmark className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{saved ? 'Saved' : 'Save Career'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleCompare(career)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        compared
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                          : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400'
                      }`}
                    >
                      <GitCompare className="w-4 h-4" aria-hidden="true" />
                      <span>{compared ? 'In Compare' : 'Compare'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onGenerateRoadmap(
                          career,
                          results.answers.educationLevel,
                          results.answers.strongestSkills
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-colors whitespace-nowrap"
                    >
                      <Map className="w-4 h-4" aria-hidden="true" />
                      <span>Learning Roadmap</span>
                    </button>
                  </div>
                </div>

                <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-500">Career Overview</h3>
                      <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                        {career.description}
                      </p>
                    </div>

                    {career.whyItMatches && (
                      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100">
                        <h3 className="text-xs font-semibold text-blue-800">
                          Why This Matches Your Interests & Skills
                        </h3>
                        <p className="text-sm text-slate-800 mt-1 leading-relaxed">
                          {career.whyItMatches}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                          Educational Qualifications
                        </h3>
                        <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                          {career.educationalQualifications}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                          Future Opportunities
                        </h3>
                        <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                          {career.futureOpportunities}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4 lg:border-l lg:border-slate-200 lg:pl-6">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-500">Required Skills</h3>
                      <p className="text-sm text-slate-800 font-medium mt-1.5 leading-relaxed">
                        {career.requiredSkills.join(' · ')}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-slate-500 mb-2">
                        Expected Salary Range
                      </h3>
                      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                        {career.salaryRanges.map((sal, i) => (
                          <div
                            key={i}
                            className="px-3.5 py-2.5 bg-slate-50/60 flex items-center justify-between gap-2 text-xs"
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

                    <button
                      type="button"
                      onClick={() => onAskAdvisorWithContext(career.name)}
                      className="text-xs font-semibold text-indigo-700 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Ask AI Advisor about becoming a {career.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // Interactive 7-Step Wizard View
  const progressPct = Math.round(((step + 1) / steps.length) * 100);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
          <span>
            Step <span className="font-mono tabular-nums">{step + 1}</span> of{' '}
            <span className="font-mono tabular-nums">{steps.length}</span>
          </span>
          <span className="font-mono tabular-nums text-blue-700">{progressPct}%</span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold text-indigo-700">
          AI Career Assessment {steps[step].multi ? '· Select one or more' : '· Select one'}
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-1.5 tracking-tight">
          {steps[step].title}
        </h1>

        <div className="mt-6">
          {step === 0 && (
            <div className="grid grid-cols-1 gap-2.5">
              {EDUCATION_LEVELS.map((opt) => {
                const active = answers.educationLevel === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, educationLevel: opt }));
                      setValidationError(null);
                    }}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between transition-all ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Array.from(new Set([...SUBJECT_OPTIONS, ...answers.favoriteSubjects])).map((opt) => {
                  const active = answers.favoriteSubjects.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('favoriteSubjects', opt)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                        active
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span>{opt}</span>
                      {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customInputs.subject}
                  onChange={(e) => setCustomInputs((c) => ({ ...c, subject: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomItem('favoriteSubjects', 'subject');
                    }
                  }}
                  placeholder="Add another subject (e.g. Biotechnology)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => addCustomItem('favoriteSubjects', 'subject')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Array.from(new Set([...SKILL_OPTIONS, ...answers.strongestSkills])).map((opt) => {
                  const active = answers.strongestSkills.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('strongestSkills', opt)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                        active
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span>{opt}</span>
                      {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customInputs.skill}
                  onChange={(e) => setCustomInputs((c) => ({ ...c, skill: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomItem('strongestSkills', 'skill');
                    }
                  }}
                  placeholder="Add another skill (e.g. Python, Video Editing)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => addCustomItem('strongestSkills', 'skill')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Array.from(new Set([...HOBBY_OPTIONS, ...answers.hobbiesInterests])).map((opt) => {
                  const active = answers.hobbiesInterests.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('hobbiesInterests', opt)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                        active
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span>{opt}</span>
                      {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customInputs.hobby}
                  onChange={(e) => setCustomInputs((c) => ({ ...c, hobby: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomItem('hobbiesInterests', 'hobby');
                    }
                  }}
                  placeholder="Add another hobby or interest"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => addCustomItem('hobbiesInterests', 'hobby')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FIELD_OPTIONS.map((opt) => {
                const active = answers.interestedFields.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleArrayItem('interestedFields', opt)}
                    className={`text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 gap-2.5">
              {WORK_STYLE_OPTIONS.map((opt) => {
                const active = answers.workStylePreferences.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleArrayItem('workStylePreferences', opt)}
                    className={`text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                      active
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GOAL_OPTIONS.map((opt) => {
                  const active = answers.futureGoals.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('futureGoals', opt)}
                      className={`text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                        active
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span>{opt}</span>
                      {active && <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <label htmlFor="additional-notes" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Optional: Anything else about your dream career, location preference, or exams?
                </label>
                <textarea
                  id="additional-notes"
                  rows={3}
                  maxLength={500}
                  value={answers.additionalNotes || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, additionalNotes: e.target.value }))
                  }
                  placeholder="e.g., Preparing for JEE/NEET, interested in studying abroad, or want remote tech opportunities..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          )}
        </div>

        {validationError && (
          <div role="alert" className="mt-5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
            {validationError}
          </div>
        )}

        {submitError && (
          <div role="alert" className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {submitError}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => {
              setValidationError(null);
              setStep((s) => Math.max(0, s - 1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all whitespace-nowrap"
          >
            <span>{step === steps.length - 1 ? 'Generate AI Recommendations' : 'Next Step'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
