import { GoogleGenAI, ThinkingLevel, Type, type GenerateContentConfig } from '@google/genai';
import type {
  AssessmentInput,
  CareerCategoryId,
  CareerProfile,
  RoadmapStage,
} from '../types/career.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'AI service is not configured. Please verify your GEMINI_API_KEY in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isNonRetryableAuthError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('not configured')
  );
}

function isTransientOrUnavailableError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    status === 503 ||
    status === 502 ||
    status === 504 ||
    status === 429 ||
    status === 500 ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('timed out')
  );
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timed out after ${ms}ms`));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateWithResilience(params: {
  contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
  config?: GenerateContentConfig;
  timeoutMs?: number;
}) {
  const ai = getGeminiClient();
  const fallbackTimeout = params.timeoutMs ?? 16000;
  const attempts: Array<{ model: string; thinkingLevel: ThinkingLevel; ms: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, ms: 6000 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.LOW, ms: fallbackTimeout },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, ms: fallbackTimeout },
  ];

  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const { model, thinkingLevel, ms } = attempts[i];
    try {
      return await withTimeout(
        ai.models.generateContent({
          model,
          contents: params.contents,
          config: {
            ...params.config,
            thinkingConfig: { thinkingLevel },
          },
        }),
        ms,
        model
      );
    } catch (err) {
      lastErr = err;
      if (isNonRetryableAuthError(err)) {
        throw err;
      }
      if (!isTransientOrUnavailableError(err) && i > 0) {
        throw err;
      }
      if (i < attempts.length - 1) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }
  throw lastErr;
}

const VALID_CATEGORIES: Record<string, CareerCategoryId> = {
  'Engineering and Technology': 'engineering-tech',
  'Artificial Intelligence and Machine Learning': 'ai-ml',
  'Medical and Healthcare': 'medical-healthcare',
  'Business and Management': 'business-management',
  'Government Jobs': 'government-jobs',
  'Design and Creativity': 'design-creativity',
  'Finance and Accounting': 'finance-accounting',
  'Science and Research': 'science-research',
};

export async function generateCareerRecommendations(answers: AssessmentInput): Promise<{
  summaryNote: string;
  recommendations: CareerProfile[];
}> {
  const prompt = `Analyze the following student profile and recommend the TOP 5 most suitable, realistic, high-potential careers tailored specifically to their answers.

Student Profile:
- Current Education Level: ${answers.educationLevel}
- Subjects Enjoyed Most: ${answers.favoriteSubjects.join(', ')}
- Strongest Skills: ${answers.strongestSkills.join(', ')}
- Hobbies & Interests: ${answers.hobbiesInterests.join(', ')}
- Interested Fields: ${answers.interestedFields.join(', ')}
- Preferred Work Styles: ${answers.workStylePreferences.join(', ')}
- Future Career Goals: ${answers.futureGoals.join(', ')}
- Additional Context: ${answers.additionalNotes?.trim() || 'None provided'}

Requirements:
1. Return exactly 5 distinct, personalized career recommendations ordered from highest to lowest fit.
2. Each career's "category" MUST be one of: "Engineering and Technology", "Artificial Intelligence and Machine Learning", "Medical and Healthcare", "Business and Management", "Government Jobs", "Design and Creativity", "Finance and Accounting", "Science and Research".
3. In "whyItMatches", explicitly reference the student's actual subjects, skills, hobbies, education level, and goals.
4. Provide realistic "salaryRanges" with at least 4 entries covering India and United States (or Global) across Entry-Level, Mid-Level, and Senior-Level.
5. Set "difficultyLevel" strictly to one of: "Beginner Friendly", "Moderate", "Challenging", "Highly Competitive".
6. Set "careerGrowthPotential" strictly to one of: "Steady", "High", "Very High", "Exponential".
7. Set "matchScore" between 75 and 98 reflecting genuine alignment.`;

  const response = await generateWithResilience({
    contents: prompt,
    timeoutMs: 18000,
    config: {
      systemInstruction:
        'You are CareerCompass AI, an empathetic, expert academic and career counsellor guiding students step by step with accurate, practical, encouraging career intelligence.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summaryNote: {
            type: Type.STRING,
            description: 'A warm 2-3 sentence executive summary of the student profile and career direction.',
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                whyItMatches: { type: Type.STRING },
                description: { type: Type.STRING },
                requiredSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                educationalQualifications: { type: Type.STRING },
                salaryRanges: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      country: { type: Type.STRING },
                      level: { type: Type.STRING },
                      range: { type: Type.STRING },
                    },
                    required: ['country', 'level', 'range'],
                  },
                },
                futureOpportunities: { type: Type.STRING },
                difficultyLevel: { type: Type.STRING },
                careerGrowthPotential: { type: Type.STRING },
              },
              required: [
                'name',
                'category',
                'matchScore',
                'whyItMatches',
                'description',
                'requiredSkills',
                'educationalQualifications',
                'salaryRanges',
                'futureOpportunities',
                'difficultyLevel',
                'careerGrowthPotential',
              ],
            },
          },
        },
        required: ['summaryNote', 'recommendations'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('The AI advisor returned an empty response. Please try again.');
  }

  const parsed = JSON.parse(rawText) as {
    summaryNote: string;
    recommendations: Array<Omit<CareerProfile, 'id' | 'categoryId'>>;
  };

  const recommendations: CareerProfile[] = (parsed.recommendations || []).slice(0, 5).map((rec, idx) => {
    const categoryId = VALID_CATEGORIES[rec.category] ?? 'engineering-tech';
    const slug = rec.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return {
      ...rec,
      id: `${slug || 'career'}-${idx + 1}`,
      categoryId,
      difficultyLevel: (['Beginner Friendly', 'Moderate', 'Challenging', 'Highly Competitive'].includes(
        rec.difficultyLevel
      )
        ? rec.difficultyLevel
        : 'Moderate') as CareerProfile['difficultyLevel'],
      careerGrowthPotential: (['Steady', 'High', 'Very High', 'Exponential'].includes(
        rec.careerGrowthPotential
      )
        ? rec.careerGrowthPotential
        : 'High') as CareerProfile['careerGrowthPotential'],
      salaryRanges: (rec.salaryRanges || []).map((s) => ({
        country: s.country,
        level: (['Entry-Level', 'Mid-Level', 'Senior-Level'].includes(s.level)
          ? s.level
          : 'Entry-Level') as 'Entry-Level' | 'Mid-Level' | 'Senior-Level',
        range: s.range,
      })),
    };
  });

  return {
    summaryNote: parsed.summaryNote,
    recommendations,
  };
}

export async function generateCareerRoadmap(params: {
  careerName: string;
  category?: string;
  educationLevel?: string;
  currentSkills?: string[];
}): Promise<{
  careerName: string;
  overview: string;
  estimatedTimeline: string;
  stages: RoadmapStage[];
}> {
  const prompt = `Create a comprehensive, beginner-friendly 7-stage personalized learning roadmap for a student pursuing the career: "${params.careerName}"${params.category ? ` (${params.category})` : ''}.

Student Context:
- Current Education Level: ${params.educationLevel || 'High School / Undergraduate Student'}
- Existing Skills: ${params.currentSkills?.length ? params.currentSkills.join(', ') : 'Starting from foundational level'}

You MUST return exactly 7 stages in this exact order with these exact "stageKey" values:
1. stageKey: "beginner_skills", title: "Beginner-Level Skills"
2. stageKey: "tools_technologies", title: "Important Tools & Technologies"
3. stageKey: "recommended_courses", title: "Recommended Courses"
4. stageKey: "practical_projects", title: "Practical Projects"
5. stageKey: "internship_opportunities", title: "Internship Opportunities"
6. stageKey: "job_preparation", title: "Job Preparation"
7. stageKey: "interview_preparation", title: "Interview Preparation"

Each stage must have 3 actionable, concrete items with clear "id" (unique short slug), "title", "detail", and "resourceHint".`;

  const response = await generateWithResilience({
    contents: prompt,
    timeoutMs: 18000,
    config: {
      systemInstruction:
        'You are CareerCompass AI, an expert academic mentor creating step-by-step career roadmaps with realistic milestones, reputable courses, practical projects, and job prep.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          careerName: { type: Type.STRING },
          overview: { type: Type.STRING },
          estimatedTimeline: { type: Type.STRING },
          stages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stageNumber: { type: Type.INTEGER },
                stageKey: { type: Type.STRING },
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      detail: { type: Type.STRING },
                      resourceHint: { type: Type.STRING },
                    },
                    required: ['id', 'title', 'detail', 'resourceHint'],
                  },
                },
              },
              required: ['stageNumber', 'stageKey', 'title', 'summary', 'items'],
            },
          },
        },
        required: ['careerName', 'overview', 'estimatedTimeline', 'stages'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Could not generate the learning roadmap. Please try again.');
  }

  const parsed = JSON.parse(rawText) as {
    careerName: string;
    overview: string;
    estimatedTimeline: string;
    stages: RoadmapStage[];
  };

  return {
    careerName: parsed.careerName || params.careerName,
    overview: parsed.overview,
    estimatedTimeline: parsed.estimatedTimeline,
    stages: (parsed.stages || []).map((stage, sIdx) => ({
      ...stage,
      stageNumber: sIdx + 1,
      items: (stage.items || []).map((item, iIdx) => ({
        ...item,
        id: `${stage.stageKey || 'stage'}-${sIdx + 1}-${iIdx + 1}`,
      })),
    })),
  };
}

export async function generateCareerAdvisorReply(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  studentContext?: {
    educationLevel?: string;
    targetCareer?: string;
    latestRecommendations?: string[];
  };
}): Promise<string> {
  const contextLines: string[] = [];
  if (params.studentContext?.educationLevel) {
    contextLines.push(`Student's Education Level: ${params.studentContext.educationLevel}`);
  }
  if (params.studentContext?.targetCareer) {
    contextLines.push(`Student's Target Career: ${params.studentContext.targetCareer}`);
  }
  if (params.studentContext?.latestRecommendations?.length) {
    contextLines.push(
      `Student's Recent AI Recommended Careers: ${params.studentContext.latestRecommendations.join(', ')}`
    );
  }

  const systemInstruction = `You are CareerCompass AI Advisor, a warm, knowledgeable, beginner-friendly personal career counsellor for students.
- Give clear, structured, actionable, and encouraging answers tailored to students (school, 12th grade, B.Tech/undergraduate, postgraduate, or career switchers).
- When answering questions like "What are the career options after 12th?" or "How can I become a software engineer?", organize your response cleanly with short headings or numbered steps and plain prose.
- Avoid technical jargon without explaining it simply.
- Keep responses concise (around 150–300 words unless deeper detail is requested) and end with a helpful follow-up question or next step.
${contextLines.length ? `\nKnown Student Context:\n${contextLines.join('\n')}` : ''}`;

  const contents = [
    ...params.history.slice(-10).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    {
      role: 'user',
      parts: [{ text: params.message }],
    },
  ];

  const response = await generateWithResilience({
    contents,
    timeoutMs: 14000,
    config: {
      systemInstruction,
    },
  });

  const text = (response.text ?? '').trim();
  if (!text) {
    throw new Error('The AI advisor could not generate a response. Please try again.');
  }
  return text;
}
