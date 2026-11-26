import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  clearUserChatMessages,
  deleteRoadmap,
  getOrCreateUser,
  getUserAssessments,
  getUserChatMessages,
  getUserRoadmaps,
  getUserSavedCareers,
  removeFavoriteCareer,
  saveAssessmentResult,
  saveChatTurn,
  saveContactMessage,
  saveFavoriteCareer,
  saveOrUpdateRoadmap,
  updateRoadmapProgress,
  updateStudentProfile,
} from './src/db/repository.ts';
import {
  generateCareerAdvisorReply,
  generateCareerRecommendations,
  generateCareerRoadmap,
} from './src/lib/gemini.ts';
import type { AssessmentInput, CareerProfile } from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiHttpStatus(err: unknown): { status: number; message: string } {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : 'AI service error';
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('not configured')) {
    return {
      status: 503,
      message: 'AI service configuration requires a valid GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI quota reached temporarily. Please wait a moment and try again.',
    };
  }
  if (
    status === 503 ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('timed out')
  ) {
    return {
      status: 503,
      message: 'The AI advisor is experiencing high traffic right now. Please retry in a few seconds.',
    };
  }
  return { status: 500, message: 'Unable to complete the AI request right now. Please try again.' };
}

function validateAssessmentInput(body: unknown): AssessmentInput | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const strArray = (val: unknown) =>
    Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).slice(0, 20) : [];

  const educationLevel = typeof b.educationLevel === 'string' ? b.educationLevel.trim() : '';
  const favoriteSubjects = strArray(b.favoriteSubjects);
  const strongestSkills = strArray(b.strongestSkills);
  const hobbiesInterests = strArray(b.hobbiesInterests);
  const interestedFields = strArray(b.interestedFields);
  const workStylePreferences = strArray(b.workStylePreferences);
  const futureGoals = strArray(b.futureGoals);
  const additionalNotes = typeof b.additionalNotes === 'string' ? b.additionalNotes.trim().slice(0, 600) : '';

  if (
    !educationLevel ||
    favoriteSubjects.length === 0 ||
    strongestSkills.length === 0 ||
    hobbiesInterests.length === 0 ||
    interestedFields.length === 0 ||
    workStylePreferences.length === 0 ||
    futureGoals.length === 0
  ) {
    return null;
  }

  return {
    educationLevel,
    favoriteSubjects,
    strongestSkills,
    hobbiesInterests,
    interestedFields,
    workStylePreferences,
    futureGoals,
    additionalNotes,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/student/bootstrap', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || `${uid}@student.local`;
    const displayName = typeof req.user!.name === 'string' ? req.user!.name : '';

    const user = await getOrCreateUser(uid, email, displayName);
    const [assessmentList, savedList, roadmapList, chatList] = await Promise.all([
      getUserAssessments(user.id),
      getUserSavedCareers(user.id),
      getUserRoadmaps(user.id),
      getUserChatMessages(user.id),
    ]);

    res.json({
      profile: {
        uid: user.uid,
        email: user.email,
        fullName: user.fullName,
        educationLevel: user.educationLevel,
        targetCareer: user.targetCareer,
        bio: user.bio,
      },
      assessments: assessmentList.map((a) => ({
        id: a.id,
        answers: a.answers,
        recommendations: a.recommendations,
        summaryNote: a.summaryNote,
        createdAt: a.createdAt.toISOString(),
      })),
      savedCareers: savedList.map((s) => s.careerData),
      roadmaps: roadmapList.map((r) => ({
        id: r.id,
        careerName: r.careerName,
        overview: r.overview,
        estimatedTimeline: r.estimatedTimeline,
        stages: r.stages,
        completedMilestoneIds: r.completedMilestoneIds,
        createdAt: r.createdAt.toISOString(),
      })),
      chatMessages: chatList.map((m) => ({
        id: String(m.id),
        role: m.role as 'user' | 'assistant',
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: 'Failed to load student dashboard data.' });
  }
});

app.put('/api/student/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || `${uid}@student.local`;
    await getOrCreateUser(uid, email);

    const body = req.body as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const educationLevel = typeof body.educationLevel === 'string' ? body.educationLevel.trim().slice(0, 120) : '';
    const targetCareer = typeof body.targetCareer === 'string' ? body.targetCareer.trim().slice(0, 160) : '';
    const bio = typeof body.bio === 'string' ? body.bio.trim().slice(0, 600) : '';

    if (!fullName) {
      return res.status(400).json({ error: 'Full name is required.' });
    }

    const updated = await updateStudentProfile(uid, {
      fullName,
      educationLevel,
      targetCareer,
      bio,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Student profile not found.' });
    }

    res.json({
      uid: updated.uid,
      email: updated.email,
      fullName: updated.fullName,
      educationLevel: updated.educationLevel,
      targetCareer: updated.targetCareer,
      bio: updated.bio,
    });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.post('/api/ai/recommend', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const answers = validateAssessmentInput(req.body);
    if (!answers) {
      return res.status(400).json({
        error: 'Please complete every assessment question before submitting.',
      });
    }

    const result = await generateCareerRecommendations(answers);

    let savedRecordId: number | null = null;
    if (req.user) {
      const user = await getOrCreateUser(
        req.user.uid,
        req.user.email || `${req.user.uid}@student.local`,
        typeof req.user.name === 'string' ? req.user.name : ''
      );
      const saved = await saveAssessmentResult(
        user.id,
        answers,
        result.recommendations,
        result.summaryNote
      );
      savedRecordId = saved.id;
    }

    res.json({
      assessmentId: savedRecordId,
      summaryNote: result.summaryNote,
      recommendations: result.recommendations,
    });
  } catch (err) {
    console.error('Recommendation error:', err);
    const { status, message } = getGeminiHttpStatus(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/assessments/claim', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      answers?: AssessmentInput;
      recommendations?: CareerProfile[];
      summaryNote?: string;
    };
    const answers = validateAssessmentInput(body?.answers);
    if (!answers || !Array.isArray(body?.recommendations) || body.recommendations.length === 0) {
      return res.status(400).json({ error: 'Invalid assessment payload.' });
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email || `${req.user!.uid}@student.local`
    );
    const saved = await saveAssessmentResult(
      user.id,
      answers,
      body.recommendations.slice(0, 5),
      typeof body.summaryNote === 'string' ? body.summaryNote : ''
    );
    res.json({
      id: saved.id,
      answers: saved.answers,
      recommendations: saved.recommendations,
      summaryNote: saved.summaryNote,
      createdAt: saved.createdAt.toISOString(),
    });
  } catch (err) {
    console.error('Claim assessment error:', err);
    res.status(500).json({ error: 'Failed to save assessment to your account.' });
  }
});

app.post('/api/ai/roadmap', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const careerName = typeof body.careerName === 'string' ? body.careerName.trim().slice(0, 140) : '';
    const category = typeof body.category === 'string' ? body.category.trim().slice(0, 100) : '';
    const educationLevel =
      typeof body.educationLevel === 'string' ? body.educationLevel.trim().slice(0, 120) : '';
    const currentSkills = Array.isArray(body.currentSkills)
      ? body.currentSkills.filter((s): s is string => typeof s === 'string').slice(0, 15)
      : [];

    if (!careerName) {
      return res.status(400).json({ error: 'Career name is required to generate a roadmap.' });
    }

    const generated = await generateCareerRoadmap({
      careerName,
      category,
      educationLevel,
      currentSkills,
    });

    if (req.user) {
      const user = await getOrCreateUser(
        req.user.uid,
        req.user.email || `${req.user.uid}@student.local`
      );
      const saved = await saveOrUpdateRoadmap(user.id, generated);
      return res.json(saved);
    }

    res.json({
      ...generated,
      completedMilestoneIds: [],
    });
  } catch (err) {
    console.error('Roadmap generation error:', err);
    const { status, message } = getGeminiHttpStatus(err);
    res.status(status).json({ error: message });
  }
});

app.put('/api/roadmaps/:id/progress', requireAuth, async (req: AuthRequest, res) => {
  try {
    const roadmapId = Number(req.params.id);
    if (!Number.isInteger(roadmapId) || roadmapId <= 0) {
      return res.status(400).json({ error: 'Invalid roadmap ID.' });
    }
    const body = req.body as { completedMilestoneIds?: unknown };
    const completedMilestoneIds = Array.isArray(body.completedMilestoneIds)
      ? body.completedMilestoneIds.filter((id): id is string => typeof id === 'string').slice(0, 100)
      : null;

    if (!completedMilestoneIds) {
      return res.status(400).json({ error: 'Invalid milestone list.' });
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email || `${req.user!.uid}@student.local`
    );
    const updated = await updateRoadmapProgress(user.id, roadmapId, completedMilestoneIds);
    if (!updated) {
      return res.status(404).json({ error: 'Roadmap not found.' });
    }

    res.json({
      id: updated.id,
      completedMilestoneIds: updated.completedMilestoneIds,
    });
  } catch (err) {
    console.error('Roadmap progress error:', err);
    res.status(500).json({ error: 'Failed to update roadmap progress.' });
  }
});

app.delete('/api/roadmaps/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const roadmapId = Number(req.params.id);
    if (!Number.isInteger(roadmapId) || roadmapId <= 0) {
      return res.status(400).json({ error: 'Invalid roadmap ID.' });
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email || `${req.user!.uid}@student.local`
    );
    await deleteRoadmap(user.id, roadmapId);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete roadmap error:', err);
    res.status(500).json({ error: 'Failed to remove roadmap.' });
  }
});

app.post('/api/saved-careers', requireAuth, async (req: AuthRequest, res) => {
  try {
    const career = req.body as CareerProfile;
    if (!career || typeof career.name !== 'string' || !career.name.trim()) {
      return res.status(400).json({ error: 'Valid career profile is required.' });
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email || `${req.user!.uid}@student.local`
    );
    await saveFavoriteCareer(user.id, career);
    const list = await getUserSavedCareers(user.id);
    res.json(list.map((s) => s.careerData));
  } catch (err) {
    console.error('Save career error:', err);
    res.status(500).json({ error: 'Failed to save favorite career.' });
  }
});

app.delete('/api/saved-careers/:careerName', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rawParam = req.params.careerName;
    const careerName = decodeURIComponent(Array.isArray(rawParam) ? rawParam[0] : rawParam || '');
    if (!careerName) {
      return res.status(400).json({ error: 'Career name is required.' });
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email || `${req.user!.uid}@student.local`
    );
    await removeFavoriteCareer(user.id, careerName);
    const list = await getUserSavedCareers(user.id);
    res.json(list.map((s) => s.careerData));
  } catch (err) {
    console.error('Remove career error:', err);
    res.status(500).json({ error: 'Failed to remove saved career.' });
  }
});

app.post('/api/ai/chat', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      message?: unknown;
      history?: unknown;
      studentContext?: {
        educationLevel?: string;
        targetCareer?: string;
        latestRecommendations?: string[];
      };
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 2000) {
      return res.status(400).json({ error: 'Please enter a valid question (up to 2000 characters).' });
    }

    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (m): m is { role: 'user' | 'assistant'; content: string } =>
              Boolean(m) &&
              typeof m === 'object' &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.content === 'string'
          )
          .slice(-12)
      : [];

    const reply = await generateCareerAdvisorReply({
      message,
      history,
      studentContext: body.studentContext,
    });

    if (req.user) {
      const user = await getOrCreateUser(
        req.user.uid,
        req.user.email || `${req.user.uid}@student.local`
      );
      await saveChatTurn(user.id, message, reply);
    }

    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err);
    const { status, message } = getGeminiHttpStatus(err);
    res.status(status).json({ error: message });
  }
});

app.delete('/api/chat', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email || `${req.user!.uid}@student.local`
    );
    await clearUserChatMessages(user.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Clear chat error:', err);
    res.status(500).json({ error: 'Failed to clear chat history.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const educationLevel =
      typeof body.educationLevel === 'string' ? body.educationLevel.trim().slice(0, 100) : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 160) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || !emailRegex.test(email) || !subject || message.length < 10) {
      return res.status(400).json({
        error: 'Please provide your name, a valid email, a subject, and a message (at least 10 characters).',
      });
    }

    const saved = await saveContactMessage({
      name,
      email,
      educationLevel,
      subject,
      message,
    });

    res.json({ ok: true, id: saved.id });
  } catch (err) {
    console.error('Contact submission error:', err);
    res.status(500).json({ error: 'Unable to send your message right now. Please try again.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerCompass AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
