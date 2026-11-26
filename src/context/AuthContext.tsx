import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import type {
  AssessmentInput,
  AssessmentRecord,
  CareerProfile,
  ChatMessage,
  LearningRoadmap,
  StudentProfile,
} from '../types/career.ts';

interface AuthContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  loadingData: boolean;
  profile: StudentProfile | null;
  assessments: AssessmentRecord[];
  savedCareers: CareerProfile[];
  roadmaps: LearningRoadmap[];
  chatMessages: ChatMessage[];
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authError: string | null;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  refreshStudentData: () => Promise<void>;
  updateProfile: (data: {
    fullName: string;
    educationLevel: string;
    targetCareer: string;
    bio: string;
  }) => Promise<void>;
  toggleSavedCareer: (career: CareerProfile) => Promise<boolean>;
  isCareerSaved: (careerName: string) => boolean;
  upsertLocalRoadmap: (roadmap: LearningRoadmap) => void;
  toggleRoadmapMilestone: (roadmapId: number, milestoneId: string) => Promise<void>;
  deleteUserRoadmap: (roadmapId: number) => Promise<void>;
  addAssessmentRecord: (record: AssessmentRecord) => void;
  claimGuestAssessment: (
    answers: AssessmentInput,
    recommendations: CareerProfile[],
    summaryNote: string
  ) => Promise<AssessmentRecord | null>;
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  clearChatHistory: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [savedCareers, setSavedCareers] = useState<CareerProfile[]>([]);
  const [roadmaps, setRoadmaps] = useState<LearningRoadmap[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const tokenRef = useRef<string | null>(null);

  const getValidToken = useCallback(async (user: User | null): Promise<string | null> => {
    if (!user) {
      tokenRef.current = null;
      return null;
    }
    const token = await user.getIdToken();
    tokenRef.current = token;
    return token;
  }, []);

  const authFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (!headers.has('Content-Type') && init.body) {
        headers.set('Content-Type', 'application/json');
      }
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await getValidToken(currentUser);
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
      }
      return fetch(input, { ...init, headers });
    },
    [getValidToken]
  );

  const refreshStudentData = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoadingData(true);
    try {
      const res = await authFetch('/api/student/bootstrap');
      if (!res.ok) {
        throw new Error('Failed to load student data');
      }
      const data = await res.json();
      setProfile(data.profile);
      setAssessments(data.assessments || []);
      setSavedCareers(data.savedCareers || []);
      setRoadmaps(data.roadmaps || []);
      setChatMessages(data.chatMessages || []);
    } catch (err) {
      console.error('Failed to bootstrap student dashboard:', err);
    } finally {
      setLoadingData(false);
    }
  }, [authFetch]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await getValidToken(user);
        await refreshStudentData();
      } else {
        tokenRef.current = null;
        setProfile(null);
        setAssessments([]);
        setSavedCareers([]);
        setRoadmaps([]);
        setChatMessages([]);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [getValidToken, refreshStudentData]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      await getValidToken(cred.user);
      await refreshStudentData();
      setAuthModalOpen(false);
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
      return false;
    }
  }, [getValidToken, refreshStudentData]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    tokenRef.current = null;
    setProfile(null);
    setAssessments([]);
    setSavedCareers([]);
    setRoadmaps([]);
    setChatMessages([]);
  }, []);

  const updateProfile = useCallback(
    async (data: { fullName: string; educationLevel: string; targetCareer: string; bio: string }) => {
      const res = await authFetch('/api/student/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not update profile.');
      }
      setProfile(json);
    },
    [authFetch]
  );

  const isCareerSaved = useCallback(
    (careerName: string) =>
      savedCareers.some((c) => c.name.toLowerCase() === careerName.toLowerCase()),
    [savedCareers]
  );

  const toggleSavedCareer = useCallback(
    async (career: CareerProfile): Promise<boolean> => {
      if (!auth.currentUser) {
        setAuthModalOpen(true);
        return false;
      }
      const alreadySaved = isCareerSaved(career.name);
      const res = alreadySaved
        ? await authFetch(`/api/saved-careers/${encodeURIComponent(career.name)}`, {
            method: 'DELETE',
          })
        : await authFetch('/api/saved-careers', {
            method: 'POST',
            body: JSON.stringify(career),
          });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update saved careers.');
      }
      setSavedCareers(json);
      return !alreadySaved;
    },
    [authFetch, isCareerSaved]
  );

  const upsertLocalRoadmap = useCallback((roadmap: LearningRoadmap) => {
    setRoadmaps((prev) => {
      const idx = prev.findIndex(
        (r) => r.careerName.toLowerCase() === roadmap.careerName.toLowerCase()
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = roadmap;
        return next;
      }
      return [roadmap, ...prev];
    });
  }, []);

  const toggleRoadmapMilestone = useCallback(
    async (roadmapId: number, milestoneId: string) => {
      const target = roadmaps.find((r) => r.id === roadmapId);
      if (!target) return;

      const exists = target.completedMilestoneIds.includes(milestoneId);
      const nextCompleted = exists
        ? target.completedMilestoneIds.filter((id) => id !== milestoneId)
        : [...target.completedMilestoneIds, milestoneId];

      setRoadmaps((prev) =>
        prev.map((r) =>
          r.id === roadmapId ? { ...r, completedMilestoneIds: nextCompleted } : r
        )
      );

      if (auth.currentUser && roadmapId > 0) {
        const res = await authFetch(`/api/roadmaps/${roadmapId}/progress`, {
          method: 'PUT',
          body: JSON.stringify({ completedMilestoneIds: nextCompleted }),
        });
        if (!res.ok) {
          // Revert on error
          setRoadmaps((prev) =>
            prev.map((r) =>
              r.id === roadmapId ? { ...r, completedMilestoneIds: target.completedMilestoneIds } : r
            )
          );
        }
      }
    },
    [authFetch, roadmaps]
  );

  const deleteUserRoadmap = useCallback(
    async (roadmapId: number) => {
      if (!auth.currentUser) return;
      const res = await authFetch(`/api/roadmaps/${roadmapId}`, { method: 'DELETE' });
      if (res.ok) {
        setRoadmaps((prev) => prev.filter((r) => r.id !== roadmapId));
      }
    },
    [authFetch]
  );

  const addAssessmentRecord = useCallback((record: AssessmentRecord) => {
    setAssessments((prev) => [record, ...prev]);
  }, []);

  const claimGuestAssessment = useCallback(
    async (
      answers: AssessmentInput,
      recommendations: CareerProfile[],
      summaryNote: string
    ): Promise<AssessmentRecord | null> => {
      if (!auth.currentUser) return null;
      const res = await authFetch('/api/assessments/claim', {
        method: 'POST',
        body: JSON.stringify({ answers, recommendations, summaryNote }),
      });
      if (!res.ok) return null;
      const record = (await res.json()) as AssessmentRecord;
      setAssessments((prev) => [record, ...prev]);
      return record;
    },
    [authFetch]
  );

  const clearChatHistory = useCallback(async () => {
    setChatMessages([]);
    if (auth.currentUser) {
      await authFetch('/api/chat', { method: 'DELETE' });
    }
  }, [authFetch]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authReady,
        loadingData,
        profile,
        assessments,
        savedCareers,
        roadmaps,
        chatMessages,
        authModalOpen,
        setAuthModalOpen,
        authError,
        signInWithGoogle,
        signOut,
        authFetch,
        refreshStudentData,
        updateProfile,
        toggleSavedCareer,
        isCareerSaved,
        upsertLocalRoadmap,
        toggleRoadmapMilestone,
        deleteUserRoadmap,
        addAssessmentRecord,
        claimGuestAssessment,
        setChatMessages,
        clearChatHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
