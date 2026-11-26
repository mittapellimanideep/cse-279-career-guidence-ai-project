import { useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Loader2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, signInWithGoogle, authError } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    await signInWithGoogle();
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 sm:p-8 shadow-xl relative">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center mb-5">
          <Compass className="w-6 h-6" aria-hidden="true" />
        </div>

        <h2 id="auth-modal-title" className="text-2xl font-bold text-slate-900 tracking-tight">
          Student Portal Sign In
        </h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Sign in or register in one step with your Google account to save your career assessments, bookmark favorite roles, and track your learning roadmap progress.
        </p>

        <div className="mt-6 space-y-3 bg-slate-50 rounded-xl p-4 border border-slate-200/80">
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Save Top 5 AI assessment reports and export PDFs anytime</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Track completed skills and projects across 7-stage roadmaps</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <BookOpen className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Keep personalized AI Career Advisor chat context synced</span>
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
          >
            {authError}
          </div>
        )}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm transition-all disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Connecting your account...</span>
              </>
            ) : (
              <span>Continue with Google Account</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Continue browsing as guest
          </button>
        </div>
      </div>
    </div>
  );
}
