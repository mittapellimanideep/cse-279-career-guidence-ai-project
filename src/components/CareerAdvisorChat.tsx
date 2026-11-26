import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Compass, Loader2, MessageSquare, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { ChatMessage } from '../types/career.ts';

const STARTER_QUESTIONS = [
  'Which career is best for me?',
  'How can I become a software engineer?',
  'What skills should I learn?',
  'Which courses should I take?',
  'What are the career options after 12th?',
  'What are the best career options after B.Tech?',
];

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={lineIdx} className="h-2" />;
    }

    const renderInlineBold = (raw: string) => {
      const parts = raw.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={pIdx} className="font-semibold text-slate-900">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={pIdx}>{part}</span>;
      });
    };

    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={lineIdx} className="text-sm font-bold text-slate-900 mt-2 mb-1">
          {trimmed.slice(4)}
        </h4>
      );
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <p key={lineIdx} className="pl-4 relative leading-relaxed">
          <span className="absolute left-1 text-blue-600">•</span>
          {renderInlineBold(trimmed.slice(2))}
        </p>
      );
    }

    return (
      <p key={lineIdx} className="leading-relaxed">
        {renderInlineBold(trimmed)}
      </p>
    );
  });
}

interface CareerAdvisorChatProps {
  prefillQuestion?: string | null;
  onConsumePrefill?: () => void;
}

export function CareerAdvisorChat({
  prefillQuestion,
  onConsumePrefill,
}: CareerAdvisorChatProps) {
  const {
    firebaseUser,
    profile,
    assessments,
    chatMessages,
    setChatMessages,
    clearChatHistory,
    authFetch,
    setAuthModalOpen,
  } = useAuth();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefillQuestion) {
      setInput(prefillQuestion);
      onConsumePrefill?.();
    }
  }, [prefillQuestion, onConsumePrefill]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, sending]);

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || sending) return;

    setError(null);
    if (!textOverride) {
      setInput('');
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      createdAt: new Date().toISOString(),
    };

    const historySnapshot = chatMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setChatMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const latestRecs =
        assessments[0]?.recommendations?.map((r) => r.name) || [];

      const res = await authFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: prompt,
          history: historySnapshot,
          studentContext: {
            educationLevel:
              profile?.educationLevel || assessments[0]?.answers?.educationLevel || '',
            targetCareer: profile?.targetCareer || '',
            latestRecommendations: latestRecs,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not reach the AI Career Advisor.');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: json.reply,
        createdAt: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setChatMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      if (!textOverride) {
        setInput(prompt);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-11rem)] min-h-[540px]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-blue-50/80 via-white to-indigo-50/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">AI Career Advisor</h1>
              <p className="text-xs text-slate-600">
                Personal career counselor for subjects, degrees, skills, and roadmaps
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!firebaseUser && (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="text-xs font-semibold text-blue-700 hover:underline px-2 py-1"
              >
                Sign in to save chat
              </button>
            )}
            {chatMessages.length > 0 && (
              <button
                type="button"
                onClick={clearChatHistory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Messages Viewport */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/40">
          {chatMessages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                Ask anything about your career path
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Get simple, practical, beginner-friendly guidance tailored to your education stage and ambitions. Try one of these popular student questions:
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-xs sm:text-sm font-medium text-slate-800 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-2xl rounded-2xl px-4 py-3.5 text-sm ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 space-y-1.5'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      renderFormattedText(msg.content)
                    )}
                  </div>
                </div>
              ))}
            </>
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-600 flex items-center gap-2.5">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
                <span>CareerCompass AI is thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick suggestions strip when chat active */}
        {chatMessages.length > 0 && (
          <div className="px-6 py-2 border-t border-slate-100 bg-white flex items-center gap-2 overflow-x-auto">
            {STARTER_QUESTIONS.slice(0, 4).map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(q)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div role="alert" className="mx-6 mb-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a career question (e.g., How can I become a data scientist after 12th?)"
            aria-label="Ask the AI Career Advisor"
            maxLength={2000}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            aria-label="Send question"
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-50 transition-all shrink-0"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
