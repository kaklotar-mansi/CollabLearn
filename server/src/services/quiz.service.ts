import { Quiz, IQuiz } from '../models/Quiz.js';
import { Question, IQuestion } from '../models/Question.js';
import { QuizAttempt, IQuizAttempt } from '../models/QuizAttempt.js';
import { Assignment, IAssignment } from '../models/Assignment.js';
import { Submission, ISubmission } from '../models/Submission.js';
import { Course } from '../models/Course.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  CreateQuizInput,
  SubmitQuizAttemptInput,
  CreateAssignmentInput,
  GradeSubmissionInput,
} from '../validators/quiz.validator.js';

export class QuizService {
  static async createQuiz(
    userId: string,
    userRole: string,
    input: CreateQuizInput
  ): Promise<{ quiz: IQuiz; questions: IQuestion[] }> {
    const course = await Course.findById(input.courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Unauthorized to create quiz for this course', 403);
    }

    const quiz = new Quiz({
      courseId: input.courseId,
      sectionId: input.sectionId,
      title: input.title,
      description: input.description,
      timeLimitMinutes: input.timeLimitMinutes,
      passingScorePercentage: input.passingScorePercentage,
      isFinalExam: input.isFinalExam,
    });
    await quiz.save();

    // Create questions
    const questionDocs = input.questions.map((q, idx) => ({
      quizId: quiz._id,
      questionText: q.questionText,
      type: q.type,
      options: q.options,
      correctOptionIndices: q.correctOptionIndices,
      explanation: q.explanation || '',
      points: q.points || 10,
      order: idx + 1,
    }));

    const questions = await Question.insertMany(questionDocs);
    return { quiz, questions: questions as any };
  }

  static async getCourseQuizzes(courseId: string): Promise<IQuiz[]> {
    return Quiz.find({ courseId }).sort({ order: 1 }).lean() as any;
  }

  static async getQuizForStudent(quizId: string, userId: string) {
    const quiz = await Quiz.findById(quizId).lean();
    if (!quiz) throw new AppError('Quiz not found', 404);

    const questions = await Question.find({ quizId }).sort({ order: 1 }).lean();

    // Redact answers from questions before sending to student
    const studentQuestions = questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      type: q.type,
      options: q.options,
      points: q.points,
      order: q.order,
    }));

    // Fetch prior attempts by this student
    const priorAttempts = await QuizAttempt.find({ quizId, userId })
      .sort({ createdAt: -1 })
      .lean();

    return {
      quiz,
      questions: studentQuestions,
      attempts: priorAttempts,
    };
  }

  static async submitQuizAttempt(
    quizId: string,
    userId: string,
    input: SubmitQuizAttemptInput
  ): Promise<{ attempt: IQuizAttempt; detailedReview: any[] }> {
    const quiz = await Quiz.findById(quizId);
    if (!quiz) throw new AppError('Quiz not found', 404);

    const actualQuestions = await Question.find({ quizId }).lean();
    const questionMap = new Map<string, (typeof actualQuestions)[0]>();
    actualQuestions.forEach((q) => questionMap.set(q._id.toString(), q));

    let totalPoints = 0;
    let maxPoints = 0;

    const detailedReview: any[] = [];
    const gradedAnswers = input.answers.map((ans) => {
      const q = questionMap.get(ans.questionId);
      if (!q) {
        return {
          questionId: ans.questionId as any,
          selectedOptionIndices: ans.selectedOptionIndices,
          isCorrect: false,
          pointsEarned: 0,
        };
      }

      maxPoints += q.points;

      // Check correctness
      const sortedSelected = [...ans.selectedOptionIndices].sort();
      const sortedCorrect = [...q.correctOptionIndices].sort();

      const isCorrect =
        sortedSelected.length === sortedCorrect.length &&
        sortedSelected.every((val, idx) => val === sortedCorrect[idx]);

      const pointsEarned = isCorrect ? q.points : 0;
      totalPoints += pointsEarned;

      detailedReview.push({
        questionId: q._id,
        questionText: q.questionText,
        options: q.options,
        selectedOptionIndices: ans.selectedOptionIndices,
        correctOptionIndices: q.correctOptionIndices,
        isCorrect,
        explanation: q.explanation,
        pointsEarned,
        maxPoints: q.points,
      });

      return {
        questionId: q._id as any,
        selectedOptionIndices: ans.selectedOptionIndices,
        isCorrect,
        pointsEarned,
      };
    });

    const scorePercentage = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;
    const passed = scorePercentage >= quiz.passingScorePercentage;

    // Determine attempt count
    const attemptCount = await QuizAttempt.countDocuments({ quizId, userId });

    const attempt = new QuizAttempt({
      userId,
      quizId,
      courseId: quiz.courseId,
      answers: gradedAnswers,
      scorePercentage,
      totalPoints,
      maxPoints,
      passed,
      timeSpentSeconds: input.timeSpentSeconds,
      attemptNumber: attemptCount + 1,
    });
    await attempt.save();

    // If passed for the first time, award +50 XP
    if (passed && attemptCount === 0) {
      await User.findByIdAndUpdate(userId, { $inc: { xp: 50 } });
    }

    return {
      attempt,
      detailedReview,
    };
  }

  // Assignments
  static async createAssignment(
    userId: string,
    userRole: string,
    input: CreateAssignmentInput
  ): Promise<IAssignment> {
    const course = await Course.findById(input.courseId);
    if (!course) throw new AppError('Course not found', 404);
    if (course.instructorId.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Unauthorized', 403);
    }

    const assignment = new Assignment({
      courseId: input.courseId,
      title: input.title,
      description: input.description,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      maxPoints: input.maxPoints || 100,
    });
    await assignment.save();
    return assignment;
  }

  static async getCourseAssignments(courseId: string, userId: string) {
    const assignments = await Assignment.find({ courseId }).sort({ order: 1 }).lean();
    const assignmentIds = assignments.map((a) => a._id);

    const submissions = await Submission.find({
      assignmentId: { $in: assignmentIds },
      userId,
    }).lean();

    const submissionMap = new Map<string, (typeof submissions)[0]>();
    submissions.forEach((s) => submissionMap.set(s.assignmentId.toString(), s));

    return assignments.map((a) => ({
      ...a,
      submission: submissionMap.get(a._id.toString()) || null,
    }));
  }

  static async submitAssignment(
    assignmentId: string,
    userId: string,
    fileUrl: string,
    fileName: string,
    comment?: string
  ): Promise<ISubmission> {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) throw new AppError('Assignment not found', 404);

    let submission = await Submission.findOne({ assignmentId, userId });
    if (submission) {
      submission.fileUrl = fileUrl;
      submission.fileName = fileName;
      submission.comment = comment || '';
      submission.status = 'submitted';
      submission.submittedAt = new Date();
      await submission.save();
    } else {
      submission = new Submission({
        assignmentId,
        courseId: assignment.courseId,
        userId,
        fileUrl,
        fileName,
        comment: comment || '',
        status: 'submitted',
        submittedAt: new Date(),
      });
      await submission.save();
      // Reward user with 15 XP for submitting
      await User.findByIdAndUpdate(userId, { $inc: { xp: 15 } });
    }

    return submission;
  }

  static async gradeSubmission(
    submissionId: string,
    instructorId: string,
    userRole: string,
    input: GradeSubmissionInput
  ): Promise<ISubmission> {
    const submission = await Submission.findById(submissionId).populate('courseId');
    if (!submission) throw new AppError('Submission not found', 404);

    const course = submission.courseId as any;
    if (course.instructorId.toString() !== instructorId && userRole !== 'admin') {
      throw new AppError('Unauthorized to grade this assignment', 403);
    }

    submission.grade = input.grade;
    submission.feedback = input.feedback;
    submission.status = input.status;
    submission.gradedBy = instructorId as any;
    submission.gradedAt = new Date();
    await submission.save();

    // Reward student with 30 XP if grade >= 70
    if (input.grade >= 70) {
      await User.findByIdAndUpdate(submission.userId, { $inc: { xp: 30 } });
    }

    return submission;
  }
}

