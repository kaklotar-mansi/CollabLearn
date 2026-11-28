import { z } from 'zod';

export const createCourseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(2, 'Category is required'),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'all']).default('all'),
  language: z.string().default('English'),
  thumbnailUrl: z.string().url().or(z.literal('')).default(''),
  price: z.number().min(0, 'Price must be non-negative').default(0),
  isPublished: z.boolean().default(false),
  outcomes: z.array(z.string()).default([]),
  prerequisites: z.array(z.string()).default([]),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createSectionSchema = z.object({
  title: z.string().min(2, 'Section title must be at least 2 characters'),
  order: z.number().int().min(0).default(0),
});

export const updateSectionSchema = createSectionSchema.partial();

export const createLessonSchema = z.object({
  sectionId: z.string().min(1, 'Section ID is required'),
  title: z.string().min(2, 'Lesson title must be at least 2 characters'),
  type: z.enum(['youtube', 'video', 'pdf', 'text']).default('youtube'),
  youtubeVideoId: z.string().optional(),
  contentUrl: z.string().optional(),
  textContent: z.string().optional().default(''),
  durationSeconds: z.number().min(0).default(0),
  order: z.number().int().min(0).default(0),
  isFreePreview: z.boolean().default(false),
});

export const updateLessonSchema = createLessonSchema.partial();

export const createReviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(3, 'Review comment must be at least 3 characters'),
});

export const courseQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'all']).optional(),
  price: z.enum(['free', 'paid']).optional(),
  sort: z.enum(['newest', 'popular', 'highest-rated', 'price-low', 'price-high']).default('newest'),
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('12'),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type CourseQueryInput = z.infer<typeof courseQuerySchema>;

