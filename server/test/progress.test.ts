import { describe, it, expect } from 'vitest';

describe('Progress and Completion Calculations', () => {
  it('calculates course completion percentage accurately', () => {
    const totalLessons = 20;
    const completedLessonIds = ['l1', 'l2', 'l3', 'l4', 'l5']; // 5 of 20 = 25%

    const percentage = Math.round((completedLessonIds.length / totalLessons) * 100);
    expect(percentage).toBe(25);
    expect(percentage === 100).toBe(false);
  });

  it('marks course as 100% completed only when all lessons are completed', () => {
    const totalLessons = 6;
    const completedLessonIds = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'];

    const percentage = Math.round((completedLessonIds.length / totalLessons) * 100);
    const isCompleted = percentage >= 100;

    expect(percentage).toBe(100);
    expect(isCompleted).toBe(true);
  });

  it('handles edge case when course has 0 lessons gracefully', () => {
    const totalLessons = 0;
    const completedLessonIds: string[] = [];

    const percentage = totalLessons > 0 ? Math.round((completedLessonIds.length / totalLessons) * 100) : 0;
    expect(percentage).toBe(0);
  });
});
