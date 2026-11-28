import { describe, it, expect } from 'vitest';

describe('Quiz Auto-Grading Algorithms', () => {
  it('correctly grades single MCQ when selected index matches', () => {
    const correctOptionIndices = [2];
    const selectedOptionIndices = [2];

    const sortedSelected = [...selectedOptionIndices].sort();
    const sortedCorrect = [...correctOptionIndices].sort();

    const isCorrect =
      sortedSelected.length === sortedCorrect.length &&
      sortedSelected.every((val, idx) => val === sortedCorrect[idx]);

    expect(isCorrect).toBe(true);
  });

  it('rejects single MCQ when selected index is wrong', () => {
    const correctOptionIndices = [2];
    const selectedOptionIndices = [0];

    const sortedSelected = [...selectedOptionIndices].sort();
    const sortedCorrect = [...correctOptionIndices].sort();

    const isCorrect =
      sortedSelected.length === sortedCorrect.length &&
      sortedSelected.every((val, idx) => val === sortedCorrect[idx]);

    expect(isCorrect).toBe(false);
  });

  it('correctly grades multi-select question regardless of selection order', () => {
    const correctOptionIndices = [0, 2, 3];
    const selectedOptionIndices = [3, 0, 2]; // out of order

    const sortedSelected = [...selectedOptionIndices].sort();
    const sortedCorrect = [...correctOptionIndices].sort();

    const isCorrect =
      sortedSelected.length === sortedCorrect.length &&
      sortedSelected.every((val, idx) => val === sortedCorrect[idx]);

    expect(isCorrect).toBe(true);
  });

  it('rejects partial or incomplete multi-select answer', () => {
    const correctOptionIndices = [0, 2, 3];
    const selectedOptionIndices = [0, 2]; // missing 3

    const sortedSelected = [...selectedOptionIndices].sort();
    const sortedCorrect = [...correctOptionIndices].sort();

    const isCorrect =
      sortedSelected.length === sortedCorrect.length &&
      sortedSelected.every((val, idx) => val === sortedCorrect[idx]);

    expect(isCorrect).toBe(false);
  });

  it('computes percentage score and passing threshold correctly', () => {
    const maxPoints = 50;
    const passingPercentage = 70;

    const pointsEarned1 = 35; // 70%
    const percentage1 = Math.round((pointsEarned1 / maxPoints) * 100);
    const passed1 = percentage1 >= passingPercentage;
    expect(percentage1).toBe(70);
    expect(passed1).toBe(true);

    const pointsEarned2 = 34; // 68%
    const percentage2 = Math.round((pointsEarned2 / maxPoints) * 100);
    const passed2 = percentage2 >= passingPercentage;
    expect(percentage2).toBe(68);
    expect(passed2).toBe(false);
  });
});
