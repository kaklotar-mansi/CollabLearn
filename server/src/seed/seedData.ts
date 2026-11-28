export interface SeedLesson {
  title: string;
  type: 'youtube' | 'text' | 'pdf';
  youtubeVideoId?: string;
  durationSeconds: number;
  textContent: string;
  isFreePreview?: boolean;
}

export interface SeedQuestion {
  questionText: string;
  type: 'single' | 'multi' | 'true_false';
  options: string[];
  correctOptionIndices: number[];
  explanation: string;
  points: number;
}

export interface SeedSection {
  title: string;
  lessons: SeedLesson[];
  quiz: {
    title: string;
    description: string;
    timeLimitMinutes: number;
    passingScorePercentage: number;
    questions: SeedQuestion[];
  };
}

export interface SeedCourse {
  title: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'all';
  language: string;
  price: number;
  description: string;
  thumbnailUrl: string;
  outcomes: string[];
  prerequisites: string[];
  instructorEmail: string;
  sections: SeedSection[];
  finalQuiz: {
    title: string;
    description: string;
    timeLimitMinutes: number;
    passingScorePercentage: number;
    questions: SeedQuestion[];
  };
  assignment: {
    title: string;
    description: string;
    maxPoints: number;
  };
}

export const SEED_BADGES = [
  {
    code: 'FIRST_LESSON',
    name: 'First Step',
    description: 'Completed your very first lecture on CollabLearn.',
    category: 'learning',
    icon: 'PlayCircle',
    xpReward: 25,
  },
  {
    code: 'STREAK_7',
    name: '7-Day Scholar',
    description: 'Maintained a consecutive 7-day learning streak.',
    category: 'streak',
    icon: 'Flame',
    xpReward: 100,
  },
  {
    code: 'QUIZ_MASTER',
    name: 'Quiz Perfectionist',
    description: 'Scored 100% on a section evaluation battery on the first attempt.',
    category: 'quiz',
    icon: 'Award',
    xpReward: 75,
  },
  {
    code: 'COURSE_COMPLETE',
    name: 'Certified Graduate',
    description: 'Successfully reached 100% curriculum completion and earned your certificate.',
    category: 'learning',
    icon: 'GraduationCap',
    xpReward: 200,
  },
  {
    code: 'COMMUNITY_PILLAR',
    name: 'Collaborative Mind',
    description: 'Actively participated in course discussion rooms and doubt threads.',
    category: 'community',
    icon: 'MessageSquare',
    xpReward: 50,
  },
];
