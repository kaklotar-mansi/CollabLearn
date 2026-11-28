import { z } from 'zod';

export const createQuizSchema = z.object({
  courseId: z.string().min(1, 'Course ID is required'),
  sectionId: z.string().optional(),
  title: z.string().min(2, 'Quiz title must be at least 2 characters'),
  description: z.string().optional().default(''),
  timeLimitMinutes: z.number().min(1).default(15),
  passingScorePercentage: z.number().min(0).max(100).default(70),
  isFinalExam: z.boolean().default(false),
  questions: z.array(
    z.object({
      questionText: z.string().min(3, 'Question text required'),
      type: z.enum(['single', 'multi', 'true_false']).default('single'),
      options: z.array(z.string().min(1)).min(2, 'At least 2 options required'),
      correctOptionIndices: z.array(z.number().int().min(0)).min(1, 'At least 1 correct option required'),
      explanation: z.string().optional().default(''),
      points: z.number().min(1).default(10),
    })
  ).min(1, 'At least one question required'),
});

export const submitQuizAttemptSchema = z.object({
  timeSpentSeconds: z.number().min(0).default(0),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      selectedOptionIndices: z.array(z.number().int().min(0)),
    })
  ),
});

export const createAssignmentSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(2),
  description: z.string().min(5),
  dueDate: z.string().datetime().optional(),
  maxPoints: z.number().min(1).default(100),
});

export const gradeSubmissionSchema = z.object({
  grade: z.number().min(0).max(100),
  feedback: z.string().default(''),
  status: z.enum(['graded', 'resubmit_requested']).default('graded'),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type SubmitQuizAttemptInput = z.infer<typeof submitQuizAttemptSchema>;
export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type GradeSubmissionInput = z.infer<typeof gradeSubmissionSchema>;

