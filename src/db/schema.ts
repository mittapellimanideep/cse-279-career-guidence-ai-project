import { relations } from 'drizzle-orm';
import { integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import type { AssessmentInput, CareerProfile, RoadmapStage } from '../types/career.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').default('').notNull(),
  educationLevel: text('education_level').default('').notNull(),
  targetCareer: text('target_career').default('').notNull(),
  bio: text('bio').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const assessments = pgTable('assessments', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  answers: jsonb('answers').$type<AssessmentInput>().notNull(),
  recommendations: jsonb('recommendations').$type<CareerProfile[]>().notNull(),
  summaryNote: text('summary_note').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedCareers = pgTable('saved_careers', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  careerName: text('career_name').notNull(),
  category: text('category').notNull(),
  careerData: jsonb('career_data').$type<CareerProfile>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const roadmaps = pgTable('roadmaps', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  careerName: text('career_name').notNull(),
  overview: text('overview').notNull(),
  estimatedTimeline: text('estimated_timeline').notNull(),
  stages: jsonb('stages').$type<RoadmapStage[]>().notNull(),
  completedMilestoneIds: jsonb('completed_milestone_ids').$type<string[]>().default([]).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  educationLevel: text('education_level').default('').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  assessments: many(assessments),
  savedCareers: many(savedCareers),
  roadmaps: many(roadmaps),
  chatMessages: many(chatMessages),
}));

export const assessmentsRelations = relations(assessments, ({ one }) => ({
  user: one(users, {
    fields: [assessments.userId],
    references: [users.id],
  }),
}));

export const savedCareersRelations = relations(savedCareers, ({ one }) => ({
  user: one(users, {
    fields: [savedCareers.userId],
    references: [users.id],
  }),
}));

export const roadmapsRelations = relations(roadmaps, ({ one }) => ({
  user: one(users, {
    fields: [roadmaps.userId],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));
