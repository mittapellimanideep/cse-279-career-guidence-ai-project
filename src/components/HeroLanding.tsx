import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  GraduationCap,
  Layers,
  Map,
  MessageSquare,
  Send,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { CAREER_CATEGORIES } from '../data/careersCatalog.ts';
import type { CareerCategoryId } from '../types/career.ts';
import type { AppView } from './Navbar.tsx';

interface HeroLandingProps {
  onNavigate: (view: AppView) => void;
  onExploreCategory: (categoryId: CareerCategoryId) => void;
}

function IllustrationFrame({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-blue-50 via-indigo-50 to-white border border-slate-200 flex flex-col items-center justify-center p-8 text-center ${className}`}
      >
        <Compass className="w-10 h-10 text-blue-600 mb-3" aria-hidden="true" />
        <p className="text-sm font-semibold text-slate-800">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HeroLanding({ onNavigate, onExploreCategory }: HeroLandingProps) {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    educationLevel: 'Undergraduate (B.Tech / B.Sc / B.Com / B.A.)',
    subject: '',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [contactError, setContactError] = useState('');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactStatus('submitting');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not send message.');
      }
      setContactStatus('success');
      setContactForm({
        name: '',
        email: '',
        educationLevel: 'Undergraduate (B.Tech / B.Sc / B.Com / B.A.)',
        subject: '',
        message: '',
      });
    } catch (err) {
      setContactStatus('error');
      setContactError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50/90 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-indigo-700 mb-3">
                Personal AI Career Guidance for Students
              </p>
              <h1
                className="font-bold tracking-tight text-slate-900 leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
              >
                Discover Your Future. Build Your Career.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Let AI guide you towards the career that matches your passion, skills, and ambitions.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('assessment')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-base shadow-sm transition-all whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Start Career Assessment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('advisor')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-slate-300 hover:border-blue-400 hover:text-blue-700 text-slate-700 font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Ask AI Career Advisor</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                <IllustrationFrame
                  src="/src/assets/images/hero_career_compass_1795602347418.jpg"
                  alt="Students exploring technology, architecture, finance, and healthcare career pathways around a compass"
                  fallbackTitle="CareerCompass AI Pathway Illustration"
                  className="w-full h-full object-cover min-h-[280px] lg:min-h-[380px]"
                />
              </div>
            </div>
          </div>

          {/* 4-column quantitative highlight strip */}
          <div className="mt-12 pt-8 border-t border-slate-200/90 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">8</p>
              <p className="text-sm font-medium text-slate-600 mt-1">Career Domains Covered</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">Top 5</p>
              <p className="text-sm font-medium text-slate-600 mt-1">AI-Matched Roles Per Student</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">7 Stages</p>
              <p className="text-sm font-medium text-slate-600 mt-1">Step-by-Step Learning Roadmaps</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">PDF</p>
              <p className="text-sm font-medium text-slate-600 mt-1">Downloadable Career Reports</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Asymmetric Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700">Step-by-Step Guidance</p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-2 text-balance">
            From classroom interests to a structured career roadmap
          </h2>
          <p className="text-slate-600 mt-3 leading-relaxed">
            Every recommendation is generated dynamically from your education stage, favorite subjects, strengths, and career goals.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Card 1 */}
          <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold text-indigo-700">01. Multi-Factor AI Assessment</p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                Personalized Top-5 career matching with clear reasoning
              </h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed max-w-xl">
                Share your education level, enjoyable subjects, strongest skills, hobbies, preferred work style, and goals. Our AI evaluates all seven dimensions to explain why each career fits you, along with salary benchmarks across countries and experience levels.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('assessment')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>Take the 7-step assessment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="px-6 sm:px-8 pb-0">
              <div className="rounded-t-xl overflow-hidden border border-b-0 border-slate-200 bg-white h-52">
                <IllustrationFrame
                  src="/src/assets/images/domain_tech_ai_1795602348273.jpg"
                  alt="Software engineering and AI career pathway illustration"
                  fallbackTitle="Technology & AI Pathways"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-indigo-700">02. Actionable Roadmaps</p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                Seven-stage learning paths with milestone tracking
              </h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Generate tailored roadmaps covering beginner skills, tools, recommended courses, portfolio projects, internships, job applications, and interview prep. Check off milestones as you learn.
              </p>
            </div>
            <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 h-48">
              <IllustrationFrame
                src="/src/assets/images/domain_business_finance_1795602348743.jpg"
                alt="Business strategy and analytics growth illustration"
                fallbackTitle="Business & Finance Growth"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Card 3 */}
          <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-indigo-700">03. Live Career Counselling</p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                24/7 AI Career Advisor for any student question
              </h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Ask about career options after 12th grade, specializations after B.Tech, essential beginner courses, or how to transition between fields with simple, beginner-friendly guidance.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('advisor')}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>Open AI Career Advisor</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 h-44">
              <IllustrationFrame
                src="/src/assets/images/domain_science_design_1795602348603.jpg"
                alt="Creative design, medical laboratory, and research illustration"
                fallbackTitle="Design & Science Pathways"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Card 4 */}
          <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-100">04. Compare & Export</p>
              <h3 className="text-2xl font-bold mt-2">
                Side-by-side career comparison and downloadable PDF reports
              </h3>
              <p className="text-sm text-blue-100 mt-3 leading-relaxed max-w-xl">
                Unsure between Data Science, Product Management, or Quantitative Finance? Compare up to three careers side-by-side on required skills, education, salary ranges, difficulty, and growth trajectory—then export your full assessment and roadmaps as a formatted PDF.
              </p>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/15">
              <div>
                <Target className="w-5 h-5 text-blue-200 mb-2" aria-hidden="true" />
                <p className="text-sm font-semibold">Side-by-Side Matrix</p>
                <p className="text-xs text-blue-100 mt-0.5">Compare salaries & skills</p>
              </div>
              <div>
                <Layers className="w-5 h-5 text-blue-200 mb-2" aria-hidden="true" />
                <p className="text-sm font-semibold">Bookmark Favorites</p>
                <p className="text-xs text-blue-100 mt-0.5">Save careers to dashboard</p>
              </div>
              <div>
                <Map className="w-5 h-5 text-blue-200 mb-2" aria-hidden="true" />
                <p className="text-sm font-semibold">PDF Export</p>
                <p className="text-xs text-blue-100 mt-0.5">Share with parents & mentors</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore 8 Categories Preview */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-indigo-700">Career Directory</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
                Explore 8 Specialized Career Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Browse all careers</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAREER_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onExploreCategory(cat.id)}
                className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 hover:shadow-sm transition-all flex flex-col justify-between group"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{cat.shortDesc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  <span>Explore field</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-blue-700">About CareerCompass AI</p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-2 text-balance">
              Built to give every student clear, unbiased career clarity
            </h2>
            <p className="text-slate-600 mt-4 leading-relaxed">
              Choosing a degree or career path after high school or university shouldn’t rely on guesswork or outdated advice. CareerCompass AI combines structured career taxonomy with AI reasoning to map your genuine strengths to real-world roles, realistic compensation expectations, and actionable learning steps.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <GraduationCap className="w-6 h-6 text-blue-600 mb-3" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">Student-First Methodology</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Whether you are in 10th/12th grade, pursuing B.Tech, studying commerce/arts, or planning a career switch, recommendations adapt to your current stage.
              </p>
            </div>
            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <ShieldCheck className="w-6 h-6 text-indigo-600 mb-3" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">Transparent & Trustworthy</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                We highlight both career growth opportunities and realistic difficulty levels, required qualifications, and entry-to-senior salary benchmarks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact-section" className="bg-slate-50 border-t border-slate-200/80 py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-sm font-semibold text-indigo-700">Contact Us</p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-2">
              Have a question for our counseling team?
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Reach out for school partnerships, feedback, or personalized guidance inquiries.
            </p>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="mt-10 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="student@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="contact-edu" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Education Stage
                </label>
                <select
                  id="contact-edu"
                  value={contactForm.educationLevel}
                  onChange={(e) => setContactForm((f) => ({ ...f, educationLevel: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option>High School (9th–10th)</option>
                  <option>Higher Secondary (11th–12th)</option>
                  <option>Undergraduate (B.Tech / B.Sc / B.Com / B.A.)</option>
                  <option>Postgraduate / Master's</option>
                  <option>Parent / Educator / Counselor</option>
                </select>
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Career counseling inquiry"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                minLength={10}
                value={contactForm.message}
                onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Tell us how we can help you..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>

            {contactStatus === 'error' && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {contactError}
              </div>
            )}

            {contactStatus === 'success' && (
              <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                Thank you! Your message has been received and saved by CareerCompass AI.
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={contactStatus === 'submitting'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{contactStatus === 'submitting' ? 'Sending...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
