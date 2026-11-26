export type CareerCategoryId =
  | 'engineering-tech'
  | 'ai-ml'
  | 'medical-healthcare'
  | 'business-management'
  | 'government-jobs'
  | 'design-creativity'
  | 'finance-accounting'
  | 'science-research';

export interface SalaryRangeEntry {
  country: string;
  level: 'Entry-Level' | 'Mid-Level' | 'Senior-Level';
  range: string;
}

export interface CareerProfile {
  id: string;
  name: string;
  category: string;
  categoryId: CareerCategoryId;
  description: string;
  requiredSkills: string[];
  educationalQualifications: string;
  salaryRanges: SalaryRangeEntry[];
  futureOpportunities: string;
  difficultyLevel: 'Beginner Friendly' | 'Moderate' | 'Challenging' | 'Highly Competitive';
  careerGrowthPotential: 'Steady' | 'High' | 'Very High' | 'Exponential';
  matchScore?: number;
  whyItMatches?: string;
}

export interface AssessmentInput {
  educationLevel: string;
  favoriteSubjects: string[];
  strongestSkills: string[];
  hobbiesInterests: string[];
  interestedFields: string[];
  workStylePreferences: string[];
  futureGoals: string[];
  additionalNotes?: string;
}

export interface AssessmentRecord {
  id: number;
  answers: AssessmentInput;
  recommendations: CareerProfile[];
  summaryNote: string;
  createdAt: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  detail: string;
  resourceHint?: string;
}

export interface RoadmapStage {
  stageNumber: number;
  stageKey:
    | 'beginner_skills'
    | 'tools_technologies'
    | 'recommended_courses'
    | 'practical_projects'
    | 'internship_opportunities'
    | 'job_preparation'
    | 'interview_preparation';
  title: string;
  summary: string;
  items: RoadmapMilestone[];
}

export interface LearningRoadmap {
  id?: number;
  careerName: string;
  overview: string;
  estimatedTimeline: string;
  stages: RoadmapStage[];
  completedMilestoneIds: string[];
  createdAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface StudentProfile {
  uid: string;
  email: string;
  fullName: string;
  educationLevel: string;
  targetCareer: string;
  bio: string;
}
