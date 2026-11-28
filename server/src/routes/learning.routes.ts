import { Router } from 'express';
import { LearningController } from '../controllers/learning.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  updateProgressSchema,
  createNoteSchema,
  createBookmarkSchema,
} from '../validators/learning.validator.js';

const router = Router();

router.get('/courses/:courseId/player', authenticate, LearningController.getPlayerState);
router.post(
  '/courses/:courseId/lessons/:lessonId/progress',
  authenticate,
  validate(updateProgressSchema),
  LearningController.updateProgress
);

router.get('/lessons/:lessonId/notes', authenticate, LearningController.getNotes);
router.post(
  '/courses/:courseId/lessons/:lessonId/notes',
  authenticate,
  validate(createNoteSchema),
  LearningController.createNote
);
router.delete('/notes/:noteId', authenticate, LearningController.deleteNote);

router.get('/lessons/:lessonId/bookmarks', authenticate, LearningController.getBookmarks);
router.post(
  '/courses/:courseId/lessons/:lessonId/bookmarks',
  authenticate,
  validate(createBookmarkSchema),
  LearningController.createBookmark
);
router.delete('/bookmarks/:bookmarkId', authenticate, LearningController.deleteBookmark);

export default router;

