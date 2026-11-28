import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { api } from '../../lib/api.js';
import { Button } from '../../components/ui/Button.js';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  RotateCcw,
  Loader2,
  HelpCircle,
} from 'lucide-react';

interface QuestionItem {
  _id: string;
  questionText: string;
  type: 'single' | 'multi' | 'true_false';
  options: string[];
  points: number;
  order: number;
}

interface DetailedReviewItem {
  questionId: string;
  questionText: string;
  options: string[];
  selectedOptionIndices: number[];
  correctOptionIndices: number[];
  isCorrect: boolean;
  explanation: string;
  pointsEarned: number;
  maxPoints: number;
}

export const QuizPlayerPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number[]>>({});
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Results State
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [detailedReview, setDetailedReview] = useState<DetailedReviewItem[]>([]);

  useEffect(() => {
    if (!quizId) return;
    setLoading(true);
    api
      .get<{ quiz: any; questions: QuestionItem[] }>(`/quizzes/${quizId}`)
      .then((res) => {
        setQuiz(res.quiz);
        setQuestions(res.questions || []);
        setTimeRemainingSeconds((res.quiz.timeLimitMinutes || 15) * 60);
      })
      .catch(() => {
        navigate('/courses');
      })
      .finally(() => setLoading(false));
  }, [quizId]);

  // Quiz Timer Countdown
  useEffect(() => {
    if (loading || isSubmitted || timeRemainingSeconds <= 0) return;

    const interval = setInterval(() => {
      setTimeRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, isSubmitted, timeRemainingSeconds]);

  const handleOptionSelect = (qId: string, optIndex: number, type: string) => {
    if (isSubmitted) return;

    setSelectedAnswers((prev) => {
      const current = prev[qId] || [];
      if (type === 'multi') {
        // Multi-select toggle
        const exists = current.includes(optIndex);
        const updated = exists ? current.filter((i) => i !== optIndex) : [...current, optIndex];
        return { ...prev, [qId]: updated };
      } else {
        // Single or true/false
        return { ...prev, [qId]: [optIndex] };
      }
    });
  };

  const handleSubmitQuiz = async () => {
    if (submitting || isSubmitted || !quizId) return;

    setSubmitting(true);
    try {
      const answersPayload = questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndices: selectedAnswers[q._id] || [],
      }));

      const totalTimeSpent = (quiz.timeLimitMinutes * 60) - timeRemainingSeconds;

      const res = await api.post<{
        attempt: any;
        detailedReview: DetailedReviewItem[];
      }>(`/quizzes/${quizId}/submit`, {
        timeSpentSeconds: Math.max(0, totalTimeSpent),
        answers: answersPayload,
      });

      setResult(res.attempt);
      setDetailedReview(res.detailedReview || []);
      setIsSubmitted(true);

      if (res.attempt?.passed) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
    } catch {
      // error handling
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-xs text-muted-light">Loading evaluation battery...</span>
      </div>
    );
  }

  const currentQ = questions[currentQIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 1. Header with Title & Live Timer */}
      <div className="border-b border-border-light dark:border-border-dark pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-muted-light">
            Knowledge Evaluation Battery
          </span>
          <h1 className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark">
            {quiz?.title}
          </h1>
        </div>

        {!isSubmitted && (
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md border font-mono font-bold text-sm ${
              timeRemainingSeconds < 120
                ? 'bg-danger-surface text-danger border-danger/30 animate-pulse'
                : 'bg-surface-light dark:bg-surface-dark border-border-light text-ink-light dark:text-ink-dark'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(timeRemainingSeconds)}</span>
          </div>
        )}
      </div>

      {/* 2. Result Screen after Submission */}
      {isSubmitted && result ? (
        <div className="space-y-8">
          <Card className="p-8 text-center space-y-6">
            <div
              className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                result.passed
                  ? 'bg-success-surface text-success'
                  : 'bg-danger-surface text-danger'
              }`}
            >
              {result.passed ? (
                <Award className="w-8 h-8" />
              ) : (
                <AlertCircle className="w-8 h-8" />
              )}
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-light">
                Evaluation Outcome
              </span>
              <h2 className="text-3xl font-serif font-bold text-ink-light dark:text-ink-dark mt-1">
                {result.passed ? 'Demonstrated Mastery — Passed' : 'Further Revision Required'}
              </h2>
              <p className="text-xs text-muted-light mt-1">
                Passing requirement: {quiz.passingScorePercentage}% &bull; Your score:{' '}
                <strong>{result.scorePercentage}%</strong> ({result.totalPoints} / {result.maxPoints} pts)
              </p>
            </div>

            {result.passed && (
              <Badge variant="accent" size="md">
                +50 Mastery XP Awarded
              </Badge>
            )}

            <div className="flex justify-center gap-3 pt-2">
              <Link to={`/learn/${quiz.courseId}`}>
                <Button variant="primary" size="md">
                  Return to Classroom Syllabus
                </Button>
              </Link>
              {!result.passed && (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => window.location.reload()}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  Retake Evaluation
                </Button>
              )}
            </div>
          </Card>

          {/* Detailed Question Explanations */}
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark">
              Question-by-Question Solution Breakdown
            </h3>

            {detailedReview.map((item, idx) => (
              <Card
                key={item.questionId}
                className={`p-5 space-y-3 border-l-4 ${
                  item.isCorrect ? 'border-l-success' : 'border-l-danger'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-muted-light">
                      Question {idx + 1}
                    </span>
                    <h4 className="font-semibold text-sm text-ink-light dark:text-ink-dark">
                      {item.questionText}
                    </h4>
                  </div>
                  <Badge variant={item.isCorrect ? 'success' : 'danger'} size="sm">
                    {item.isCorrect ? `+${item.pointsEarned} pts` : '0 pts'}
                  </Badge>
                </div>

                <div className="space-y-1.5 pt-2 text-xs">
                  {item.options.map((opt, oIdx) => {
                    const isUserChoice = item.selectedOptionIndices?.includes(oIdx);
                    const isCorrectAnswer = item.correctOptionIndices?.includes(oIdx);

                    return (
                      <div
                        key={oIdx}
                        className={`p-2.5 rounded-md border flex items-center justify-between ${
                          isCorrectAnswer
                            ? 'bg-success-surface dark:bg-success/20 border-success/40 text-success font-medium'
                            : isUserChoice && !isCorrectAnswer
                            ? 'bg-danger-surface dark:bg-danger/20 border-danger/40 text-danger'
                            : 'bg-surface-light dark:bg-surface-dark border-border-light text-muted-light'
                        }`}
                      >
                        <span>{opt}</span>
                        {isCorrectAnswer && <CheckCircle2 className="w-4 h-4 text-success shrink-0" />}
                        {isUserChoice && !isCorrectAnswer && (
                          <XCircle className="w-4 h-4 text-danger shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {item.explanation && (
                  <div className="p-3 bg-canvas-light dark:bg-canvas-dark rounded border border-border-light dark:border-border-dark text-xs space-y-1">
                    <span className="font-semibold text-primary dark:text-primary-dark">
                      Pedagogical Explanation:
                    </span>
                    <p className="text-muted-light leading-relaxed">{item.explanation}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      ) : (
        /* 3. Active Quiz Taking Screen */
        <div className="space-y-6">
          {/* Question Stepper Navigation */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            {questions.map((q, idx) => {
              const hasAnswered = (selectedAnswers[q._id] || []).length > 0;
              const isCurrent = idx === currentQIndex;

              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors shrink-0 border ${
                    isCurrent
                      ? 'border-primary bg-primary text-white shadow-subtle'
                      : hasAnswered
                      ? 'border-primary/40 bg-primary-surface text-primary'
                      : 'border-border-light text-muted-light hover:bg-canvas-light'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {currentQ && (
            <Card className="p-6 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-border-light dark:border-border-dark pb-4">
                <div>
                  <span className="text-[11px] font-mono text-muted-light uppercase">
                    Question {currentQIndex + 1} of {questions.length} &bull; {currentQ.points} points
                  </span>
                  <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark mt-1">
                    {currentQ.questionText}
                  </h3>
                </div>
                <Badge variant="outline" size="sm">
                  {currentQ.type === 'multi' ? 'Multi-Select' : 'Single Choice'}
                </Badge>
              </div>

              {/* Options Selector */}
              <div className="space-y-2.5">
                {currentQ.options.map((option, optIdx) => {
                  const isSelected = (selectedAnswers[currentQ._id] || []).includes(optIdx);

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleOptionSelect(currentQ._id, optIdx, currentQ.type)}
                      className={`w-full p-4 rounded-md text-left text-xs sm:text-sm font-medium border transition-colors flex items-center justify-between ${
                        isSelected
                          ? 'border-primary bg-primary-surface dark:bg-primary-darkSurface text-primary ring-1 ring-primary'
                          : 'border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark hover:bg-canvas-light'
                      }`}
                    >
                      <span>{option}</span>
                      <div
                        className={`w-5 h-5 rounded ${
                          currentQ.type === 'multi' ? 'rounded' : 'rounded-full'
                        } border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-primary bg-primary text-white'
                            : 'border-border-light'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Navigation & Submit Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border-light dark:border-border-dark">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentQIndex === 0}
                  onClick={() => setCurrentQIndex((prev) => prev - 1)}
                  leftIcon={<ChevronLeft className="w-4 h-4" />}
                >
                  Previous
                </Button>

                {currentQIndex < questions.length - 1 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setCurrentQIndex((prev) => prev + 1)}
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button
                    variant="accent"
                    size="sm"
                    isLoading={submitting}
                    onClick={handleSubmitQuiz}
                  >
                    Submit Evaluation
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

