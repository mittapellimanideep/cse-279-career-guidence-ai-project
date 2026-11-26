import { useCallback, useEffect, useState } from 'react';
import { Compass, GitCompare } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { Navbar, type AppView } from './components/Navbar.tsx';
import { HeroLanding } from './components/HeroLanding.tsx';
import { AssessmentWizard } from './components/AssessmentWizard.tsx';
import { CareerExplorer } from './components/CareerExplorer.tsx';
import { CareerAdvisorChat } from './components/CareerAdvisorChat.tsx';
import { StudentDashboard } from './components/StudentDashboard.tsx';
import { RoadmapDrawer } from './components/RoadmapDrawer.tsx';
import { CareerComparisonModal } from './components/CareerComparisonModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import type {
  AssessmentInput,
  AssessmentRecord,
  CareerCategoryId,
  CareerProfile,
  LearningRoadmap,
} from './types/career.ts';

function CareerCompassShell() {
  const { authFetch, profile, roadmaps, upsertLocalRoadmap } = useAuth();

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<CareerCategoryId | 'all'>('all');
  const [compareList, setCompareList] = useState<CareerProfile[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const [activeAssessmentResults, setActiveAssessmentResults] = useState<{
    answers: AssessmentInput;
    summaryNote: string;
    recommendations: CareerProfile[];
  } | null>(null);

  const [roadmapDrawerOpen, setRoadmapDrawerOpen] = useState(false);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [activeRoadmap, setActiveRoadmap] = useState<LearningRoadmap | null>(null);
  const [roadmapTargetName, setRoadmapTargetName] = useState('');
  const [lastRoadmapRequest, setLastRoadmapRequest] = useState<{
    career: CareerProfile;
    educationLevel?: string;
    skills?: string[];
  } | null>(null);

  const [advisorPrefill, setAdvisorPrefill] = useState<string | null>(null);

  const navigateTo = useCallback((view: AppView) => {
    if (view === 'about' || view === 'contact') {
      setActiveView('home');
      setTimeout(() => {
        const el = document.getElementById(
          view === 'about' ? 'about-section' : 'contact-section'
        );
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    if (view === 'assessment') {
      setActiveAssessmentResults(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExploreCategory = useCallback((categoryId: CareerCategoryId) => {
    setSelectedCategory(categoryId);
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleCompare = useCallback((career: CareerProfile) => {
    setCompareList((prev) => {
      const exists = prev.some((c) => c.name === career.name);
      if (exists) {
        return prev.filter((c) => c.name !== career.name);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), career];
      }
      return [...prev, career];
    });
  }, []);

  const handleGenerateRoadmap = useCallback(
    async (career: CareerProfile, educationLevel?: string, skills?: string[]) => {
      setLastRoadmapRequest({ career, educationLevel, skills });
      setRoadmapTargetName(career.name);
      setRoadmapDrawerOpen(true);
      setRoadmapError(null);

      // Check if user already has a saved roadmap for this career
      const existing = roadmaps.find(
        (r) => r.careerName.toLowerCase() === career.name.toLowerCase()
      );
      if (existing) {
        setActiveRoadmap(existing);
        setRoadmapLoading(false);
        return;
      }

      setActiveRoadmap(null);
      setRoadmapLoading(true);
      try {
        const res = await authFetch('/api/ai/roadmap', {
          method: 'POST',
          body: JSON.stringify({
            careerName: career.name,
            category: career.category,
            educationLevel: educationLevel || profile?.educationLevel || '',
            currentSkills: skills || [],
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Could not generate learning roadmap.');
        }
        const generated = json as LearningRoadmap;
        setActiveRoadmap(generated);
        upsertLocalRoadmap(generated);
      } catch (err) {
        setRoadmapError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
      } finally {
        setRoadmapLoading(false);
      }
    },
    [authFetch, profile?.educationLevel, roadmaps, upsertLocalRoadmap]
  );

  // Sync activeRoadmap when user toggles checkboxes in AuthContext
  useEffect(() => {
    if (!activeRoadmap?.id) return;
    const synced = roadmaps.find((r) => r.id === activeRoadmap.id);
    if (synced) {
      setActiveRoadmap(synced);
    }
  }, [roadmaps, activeRoadmap?.id]);

  const handleLocalToggleMilestone = (milestoneId: string) => {
    setActiveRoadmap((prev) => {
      if (!prev) return prev;
      const exists = prev.completedMilestoneIds.includes(milestoneId);
      const nextIds = exists
        ? prev.completedMilestoneIds.filter((id) => id !== milestoneId)
        : [...prev.completedMilestoneIds, milestoneId];
      return { ...prev, completedMilestoneIds: nextIds };
    });
  };

  const roadmapsByCareer: Record<string, LearningRoadmap> = {};
  roadmaps.forEach((r) => {
    roadmapsByCareer[r.careerName] = r;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activeView={activeView} onNavigate={navigateTo} />

      <main className="flex-1">
        {activeView === 'home' && (
          <HeroLanding
            onNavigate={navigateTo}
            onExploreCategory={handleExploreCategory}
          />
        )}

        {activeView === 'assessment' && (
          <AssessmentWizard
            key={activeAssessmentResults ? 'loaded-report' : 'fresh-wizard'}
            initialResults={activeAssessmentResults}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareModalOpen(true)}
            onGenerateRoadmap={handleGenerateRoadmap}
            roadmapsByCareer={roadmapsByCareer}
            onAskAdvisorWithContext={(careerName) => {
              setAdvisorPrefill(
                `What steps, skills, and courses should I focus on to become a ${careerName}?`
              );
              navigateTo('advisor');
            }}
          />
        )}

        {activeView === 'explore' && (
          <CareerExplorer
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareModalOpen(true)}
            onGenerateRoadmap={(career) => handleGenerateRoadmap(career)}
          />
        )}

        {activeView === 'advisor' && (
          <CareerAdvisorChat
            prefillQuestion={advisorPrefill}
            onConsumePrefill={() => setAdvisorPrefill(null)}
          />
        )}

        {activeView === 'dashboard' && (
          <StudentDashboard
            onNavigate={navigateTo}
            onOpenAssessmentReport={(record: AssessmentRecord) => {
              setActiveAssessmentResults({
                answers: record.answers,
                summaryNote: record.summaryNote,
                recommendations: record.recommendations,
              });
              setActiveView('assessment');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenRoadmap={(rm) => {
              setActiveRoadmap(rm);
              setRoadmapTargetName(rm.careerName);
              setRoadmapError(null);
              setRoadmapLoading(false);
              setRoadmapDrawerOpen(true);
            }}
            onGenerateRoadmap={(career) => handleGenerateRoadmap(career)}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareModalOpen(true)}
          />
        )}
      </main>

      {/* Floating Comparison Bar when 2+ careers selected */}
      {compareList.length >= 2 && !compareModalOpen && (
        <div className="fixed bottom-5 right-5 z-30">
          <button
            type="button"
            onClick={() => setCompareModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-lg hover:bg-slate-800 transition-colors"
          >
            <GitCompare className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span>Compare Careers ({compareList.length})</span>
          </button>
        </div>
      )}

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900">
            <Compass className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <span>CareerCompass AI</span>
            <span className="text-slate-400 font-normal">·</span>
            <span className="text-xs font-normal text-slate-500">
              AI-Powered Student Career Guidance
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                setActiveAssessmentResults(null);
                navigateTo('assessment');
              }}
              className="hover:text-slate-900"
            >
              Career Assessment
            </button>
            <button type="button" onClick={() => navigateTo('explore')} className="hover:text-slate-900">
              Explore Careers
            </button>
            <button type="button" onClick={() => navigateTo('advisor')} className="hover:text-slate-900">
              AI Career Advisor
            </button>
            <button type="button" onClick={() => navigateTo('about')} className="hover:text-slate-900">
              About Us
            </button>
            <button type="button" onClick={() => navigateTo('contact')} className="hover:text-slate-900">
              Contact
            </button>
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} CareerCompass AI
          </p>
        </div>
      </footer>

      <RoadmapDrawer
        roadmap={activeRoadmap}
        loading={roadmapLoading}
        error={roadmapError}
        targetCareerName={roadmapTargetName}
        open={roadmapDrawerOpen}
        onClose={() => setRoadmapDrawerOpen(false)}
        onLocalToggleMilestone={handleLocalToggleMilestone}
        onRetry={
          lastRoadmapRequest
            ? () =>
                handleGenerateRoadmap(
                  lastRoadmapRequest.career,
                  lastRoadmapRequest.educationLevel,
                  lastRoadmapRequest.skills
                )
            : undefined
        }
      />

      <CareerComparisonModal
        careers={compareList}
        open={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        onRemoveCareer={(name) =>
          setCompareList((prev) => prev.filter((c) => c.name !== name))
        }
        onGenerateRoadmap={(career) => handleGenerateRoadmap(career)}
      />

      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CareerCompassShell />
    </AuthProvider>
  );
}
