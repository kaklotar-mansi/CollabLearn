import { z } from 'zod';

export const updateProgressSchema = z.object({
  lastPositionSeconds: z.number().min(0).default(0),
  isCompleted: z.boolean().optional(),
});

export const createNoteSchema = z.object({
  content: z.string().min(1, 'Note content cannot be empty'),
  timestampSeconds: z.number().min(0).default(0),
});

export const updateNoteSchema = z.object({
  content: z.string().min(1, 'Note content cannot be empty'),
});

export const createBookmarkSchema = z.object({
  title: z.string().min(1, 'Bookmark title cannot be empty'),
  timestampSeconds: z.number().min(0).default(0),
});

export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
export type CreateBookmarkInput = z.infer<typeof createBookmarkSchema>;

