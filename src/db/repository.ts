import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  assessments,
  chatMessages,
  contactMessages,
  roadmaps,
  savedCareers,
  users,
} from './schema.ts';
import type {
  AssessmentInput,
  CareerProfile,
  LearningRoadmap,
  RoadmapStage,
} from '../types/career.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      if (existing[0].email !== email) {
        const updated = await db
          .update(users)
          .set({ email })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return existing[0];
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: displayName?.trim() || email.split('@')[0] || 'Student',
        educationLevel: '',
        targetCareer: '',
        bio: '',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Failed to synchronize student profile.', { cause: error });
  }
}

export async function updateStudentProfile(
  uid: string,
  data: { fullName: string; educationLevel: string; targetCareer: string; bio: string }
) {
  try {
    const updated = await db
      .update(users)
      .set({
        fullName: data.fullName,
        educationLevel: data.educationLevel,
        targetCareer: data.targetCareer,
        bio: data.bio,
      })
      .where(eq(users.uid, uid))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database error in updateStudentProfile:', error);
    throw new Error('Failed to update student profile.', { cause: error });
  }
}

export async function saveAssessmentResult(
  userId: number,
  answers: AssessmentInput,
  recommendations: CareerProfile[],
  summaryNote: string
) {
  try {
    const inserted = await db
      .insert(assessments)
      .values({
        userId,
        answers,
        recommendations,
        summaryNote,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database error in saveAssessmentResult:', error);
    throw new Error('Failed to save assessment results.', { cause: error });
  }
}

export async function getUserAssessments(userId: number) {
  try {
    return await db
      .select()
      .from(assessments)
      .where(eq(assessments.userId, userId))
      .orderBy(desc(assessments.createdAt));
  } catch (error) {
    console.error('Database error in getUserAssessments:', error);
    throw new Error('Failed to load assessment history.', { cause: error });
  }
}

export async function getUserSavedCareers(userId: number) {
  try {
    return await db
      .select()
      .from(savedCareers)
      .where(eq(savedCareers.userId, userId))
      .orderBy(desc(savedCareers.createdAt));
  } catch (error) {
    console.error('Database error in getUserSavedCareers:', error);
    throw new Error('Failed to load saved careers.', { cause: error });
  }
}

export async function saveFavoriteCareer(userId: number, career: CareerProfile) {
  try {
    const existing = await db
      .select()
      .from(savedCareers)
      .where(
        and(eq(savedCareers.userId, userId), eq(savedCareers.careerName, career.name))
      )
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const inserted = await db
      .insert(savedCareers)
      .values({
        userId,
        careerName: career.name,
        category: career.category,
        careerData: career,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database error in saveFavoriteCareer:', error);
    throw new Error('Failed to save favorite career.', { cause: error });
  }
}

export async function removeFavoriteCareer(userId: number, careerName: string) {
  try {
    await db
      .delete(savedCareers)
      .where(and(eq(savedCareers.userId, userId), eq(savedCareers.careerName, careerName)));
    return true;
  } catch (error) {
    console.error('Database error in removeFavoriteCareer:', error);
    throw new Error('Failed to remove saved career.', { cause: error });
  }
}

export async function getUserRoadmaps(userId: number) {
  try {
    return await db
      .select()
      .from(roadmaps)
      .where(eq(roadmaps.userId, userId))
      .orderBy(desc(roadmaps.updatedAt));
  } catch (error) {
    console.error('Database error in getUserRoadmaps:', error);
    throw new Error('Failed to load learning roadmaps.', { cause: error });
  }
}

export async function saveOrUpdateRoadmap(
  userId: number,
  roadmap: {
    careerName: string;
    overview: string;
    estimatedTimeline: string;
    stages: RoadmapStage[];
  }
): Promise<LearningRoadmap> {
  try {
    const existing = await db
      .select()
      .from(roadmaps)
      .where(and(eq(roadmaps.userId, userId), eq(roadmaps.careerName, roadmap.careerName)))
      .limit(1);

    if (existing.length > 0) {
      const updated = await db
        .update(roadmaps)
        .set({
          overview: roadmap.overview,
          estimatedTimeline: roadmap.estimatedTimeline,
          stages: roadmap.stages,
          updatedAt: new Date(),
        })
        .where(and(eq(roadmaps.id, existing[0].id), eq(roadmaps.userId, userId)))
        .returning();
      return {
        id: updated[0].id,
        careerName: updated[0].careerName,
        overview: updated[0].overview,
        estimatedTimeline: updated[0].estimatedTimeline,
        stages: updated[0].stages,
        completedMilestoneIds: updated[0].completedMilestoneIds,
        createdAt: updated[0].createdAt.toISOString(),
      };
    }

    const inserted = await db
      .insert(roadmaps)
      .values({
        userId,
        careerName: roadmap.careerName,
        overview: roadmap.overview,
        estimatedTimeline: roadmap.estimatedTimeline,
        stages: roadmap.stages,
        completedMilestoneIds: [],
      })
      .returning();

    return {
      id: inserted[0].id,
      careerName: inserted[0].careerName,
      overview: inserted[0].overview,
      estimatedTimeline: inserted[0].estimatedTimeline,
      stages: inserted[0].stages,
      completedMilestoneIds: inserted[0].completedMilestoneIds,
      createdAt: inserted[0].createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Database error in saveOrUpdateRoadmap:', error);
    throw new Error('Failed to save learning roadmap.', { cause: error });
  }
}

export async function updateRoadmapProgress(
  userId: number,
  roadmapId: number,
  completedMilestoneIds: string[]
) {
  try {
    const updated = await db
      .update(roadmaps)
      .set({
        completedMilestoneIds,
        updatedAt: new Date(),
      })
      .where(and(eq(roadmaps.id, roadmapId), eq(roadmaps.userId, userId)))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database error in updateRoadmapProgress:', error);
    throw new Error('Failed to update roadmap progress.', { cause: error });
  }
}

export async function deleteRoadmap(userId: number, roadmapId: number) {
  try {
    await db
      .delete(roadmaps)
      .where(and(eq(roadmaps.id, roadmapId), eq(roadmaps.userId, userId)));
    return true;
  } catch (error) {
    console.error('Database error in deleteRoadmap:', error);
    throw new Error('Failed to delete roadmap.', { cause: error });
  }
}

export async function getUserChatMessages(userId: number) {
  try {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(chatMessages.createdAt);
  } catch (error) {
    console.error('Database error in getUserChatMessages:', error);
    throw new Error('Failed to load chat history.', { cause: error });
  }
}

export async function saveChatTurn(userId: number, userMsg: string, assistantMsg: string) {
  try {
    await db.insert(chatMessages).values([
      { userId, role: 'user', content: userMsg },
      { userId, role: 'assistant', content: assistantMsg },
    ]);
  } catch (error) {
    console.error('Database error in saveChatTurn:', error);
    throw new Error('Failed to save conversation.', { cause: error });
  }
}

export async function clearUserChatMessages(userId: number) {
  try {
    await db.delete(chatMessages).where(eq(chatMessages.userId, userId));
    return true;
  } catch (error) {
    console.error('Database error in clearUserChatMessages:', error);
    throw new Error('Failed to clear chat history.', { cause: error });
  }
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  educationLevel: string;
  subject: string;
  message: string;
}) {
  try {
    const inserted = await db.insert(contactMessages).values(input).returning();
    return inserted[0];
  } catch (error) {
    console.error('Database error in saveContactMessage:', error);
    throw new Error('Failed to submit your message.', { cause: error });
  }
}
