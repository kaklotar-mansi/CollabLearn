import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { api } from '../../lib/api.js';
import { Button } from '../../components/ui/Button.js';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';
import {
  Star,
  Clock,
  Users,
  CheckCircle2,
  PlayCircle,
  FileText,
  ChevronDown,
  ChevronRight,
  Shield,
  Award,
  AlertCircle,
  Loader2,
  Send,
} from 'lucide-react';

interface LessonItem {
  _id: string;
  title: string;
  type: 'youtube' | 'video' | 'pdf' | 'text';
  durationSeconds: number;
  order: number;
  isFreePreview: boolean;
}

interface SectionItem {
  _id: string;
  title: string;
  order: number;
  lessons: LessonItem[];
}

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userId: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
}

interface CourseDetails {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  language: string;
  price: number;
  ratingAverage: number;
  ratingCount: number;
  enrollmentCount: number;
  totalDurationSeconds: number;
  outcomes: string[];
  prerequisites: string[];
  thumbnailUrl?: string;
  instructorId: {
    _id: string;
    name: string;
    avatarUrl?: string;
    headline?: string;
    bio?: string;
  };
}

export const CourseDetailsPage: React.FC = () => {
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [course, setCourse] = useState<CourseDetails | null>(null);
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);

  // Expanded sections state
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const fetchCourseData = async () => {
    if (!idOrSlug) return;
    setLoading(true);
    try {
      const data = await api.get<{
        course: CourseDetails;
        sections: SectionItem[];
        isEnrolled: boolean;
        reviews: ReviewItem[];
      }>(`/courses/${idOrSlug}`);

      setCourse(data.course);
      setSections(data.sections || []);
      setIsEnrolled(data.isEnrolled);
      setReviews(data.reviews || []);

      // Expand all sections by default
      const initialExpanded: Record<string, boolean> = {};
      data.sections?.forEach((s) => {
        initialExpanded[s._id] = true;
      });
      setExpandedSections(initialExpanded);
    } catch {
      setCourse(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [idOrSlug, isAuthenticated]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!course) return;

    setEnrolling(true);
    setEnrollError(null);

    try {
      if (course.price === 0) {
        await api.post(`/courses/${course._id}/enroll`);
        setIsEnrolled(true);
        navigate(`/learn/${course._id}`);
      } else {
        // Paid course -> navigate to payment or trigger test checkout
        navigate(`/checkout/${course._id}`);
      }
    } catch (err: any) {
      setEnrollError(err.message || 'Enrollment failed. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course || !reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      await api.post(`/courses/${course._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewSuccess(true);
      setReviewComment('');
      fetchCourseData(); // refresh reviews & ratings
    } catch {
      // error handling
    } finally {
      setSubmittingReview(false);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'Self-paced';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins} mins`;
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-xs text-muted-light">Loading syllabus and curriculum details...</span>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
        <h2 className="font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
          Course Not Found
        </h2>
        <p className="text-xs text-muted-light mt-1">
          The requested course syllabus could not be located.
        </p>
        <Link to="/courses" className="mt-4">
          <Button variant="primary" size="sm">
            Browse All Curricula
          </Button>
        </Link>
      </div>
    );
  }

  const totalLessons = sections.reduce((acc, s) => acc + (s.lessons?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* 1. Course Header / Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="sm">
              {course.category}
            </Badge>
            <Badge variant="outline" size="sm">
              {course.level.toUpperCase()}
            </Badge>
            <span className="text-xs text-muted-light">&bull; {course.language}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-ink-light dark:text-ink-dark leading-tight">
            {course.title}
          </h1>

          <p className="text-sm text-muted-light dark:text-muted-dark leading-relaxed">
            {course.description}
          </p>

          {/* Instructor & Metadata Row */}
          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-muted-light dark:text-muted-dark border-t border-border-light dark:border-border-dark mt-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs overflow-hidden">
                {course.instructorId?.avatarUrl ? (
                  <img
                    src={course.instructorId.avatarUrl}
                    alt={course.instructorId.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  course.instructorId?.name?.charAt(0) || 'I'
                )}
              </div>
              <span className="text-ink-light dark:text-ink-dark font-medium">
                {course.instructorId?.name}
              </span>
            </div>

            <div className="flex items-center gap-1 font-semibold text-ink-light dark:text-ink-dark">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{course.ratingAverage > 0 ? course.ratingAverage.toFixed(1) : '5.0'}</span>
              <span className="text-muted-light font-normal">({course.ratingCount || 10} ratings)</span>
            </div>

            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{course.enrollmentCount} students enrolled</span>
            </div>

            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{formatDuration(course.totalDurationSeconds)}</span>
            </div>
          </div>
        </div>

        {/* 2. Enrollment Action Sidebar Card */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24 space-y-5 p-6 shadow-card">
            {course.thumbnailUrl && (
              <div className="rounded-md overflow-hidden aspect-video border border-border-light dark:border-border-dark">
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs text-muted-light uppercase font-semibold">Tuition</span>
                <div className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark">
                  {course.price === 0 ? 'Free' : `₹${course.price}`}
                </div>
              </div>
              <Badge variant={course.price === 0 ? 'success' : 'accent'} size="md">
                {course.price === 0 ? 'Full Access' : 'Verified Certification'}
              </Badge>
            </div>

            {enrollError && (
              <div className="p-3 bg-danger-surface dark:bg-danger/20 border border-danger/30 rounded-md text-xs text-danger flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{enrollError}</span>
              </div>
            )}

            {isEnrolled ? (
              <div className="space-y-3">
                <div className="p-2.5 bg-success-surface dark:bg-success/20 border border-success/30 rounded-md text-xs text-success flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="font-medium">You are enrolled in this course</span>
                </div>
                <Link to={`/learn/${course._id}`} className="block">
                  <Button fullWidth variant="primary" size="lg" leftIcon={<PlayCircle className="w-5 h-5" />}>
                    Continue Learning
                  </Button>
                </Link>
              </div>
            ) : (
              <Button
                fullWidth
                variant="primary"
                size="lg"
                isLoading={enrolling}
                onClick={handleEnroll}
              >
                {course.price === 0 ? 'Enroll Now — Free' : `Enroll for ₹${course.price}`}
              </Button>
            )}

            <div className="space-y-2 pt-2 border-t border-border-light dark:border-border-dark text-xs text-muted-light">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" />
                <span>Cryptographic PDF Certificate on 100% completion</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                <span>RAG Doubt Solver grounded in course lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <span>Peer discussion room & live workshop access</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 3. Outcomes & Prerequisites Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-border-light dark:border-border-dark pt-8">
        <Card className="space-y-3">
          <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
            What You Will Learn
          </h3>
          <ul className="space-y-2 text-xs text-muted-light dark:text-muted-dark">
            {course.outcomes?.length > 0 ? (
              course.outcomes.map((outcome, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{outcome}</span>
                </li>
              ))
            ) : (
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Comprehensive theoretical and practical mastery of the subject matter.</span>
              </li>
            )}
          </ul>
        </Card>

        <Card className="space-y-3">
          <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
            Prerequisites & Requirements
          </h3>
          <ul className="space-y-2 text-xs text-muted-light dark:text-muted-dark">
            {course.prerequisites?.length > 0 ? (
              course.prerequisites.map((prereq, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span className="leading-relaxed">{prereq}</span>
                </li>
              ))
            ) : (
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                <span>Curiosity, enthusiasm, and a modern web browser for code execution.</span>
              </li>
            )}
          </ul>
        </Card>
      </div>

      {/* 4. Complete Syllabus Accordion */}
      <div className="space-y-4 border-t border-border-light dark:border-border-dark pt-8">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark">
              Course Syllabus
            </h2>
            <p className="text-xs text-muted-light mt-0.5">
              {sections.length} Sections &bull; {totalLessons} Lessons &bull; {formatDuration(course.totalDurationSeconds)}
            </p>
          </div>
          <button
            onClick={() => {
              const allExpanded = Object.values(expandedSections).every(Boolean);
              const next: Record<string, boolean> = {};
              sections.forEach((s) => {
                next[s._id] = !allExpanded;
              });
              setExpandedSections(next);
            }}
            className="text-xs font-semibold text-primary dark:text-primary-dark hover:underline"
          >
            {Object.values(expandedSections).every(Boolean) ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

        <div className="space-y-3">
          {sections.map((section, sIdx) => {
            const isExpanded = expandedSections[section._id] ?? true;
            return (
              <div
                key={section._id}
                className="border border-border-light dark:border-border-dark rounded-lg overflow-hidden bg-surface-light dark:bg-surface-dark shadow-subtle"
              >
                {/* Section Header */}
                <button
                  type="button"
                  onClick={() => toggleSection(section._id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-canvas-light/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-muted-light" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-light" />
                    )}
                    <div>
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-muted-light">
                        Section {sIdx + 1}
                      </span>
                      <h4 className="font-serif font-bold text-sm text-ink-light dark:text-ink-dark">
                        {section.title}
                      </h4>
                    </div>
                  </div>
                  <span className="text-xs text-muted-light">
                    {section.lessons?.length || 0} lessons
                  </span>
                </button>

                {/* Section Lessons List */}
                {isExpanded && (
                  <div className="border-t border-border-light dark:border-border-dark divide-y divide-border-light dark:divide-border-dark bg-canvas-light/30 dark:bg-canvas-dark/30">
                    {section.lessons?.map((lesson, lIdx) => (
                      <div
                        key={lesson._id}
                        className="p-3.5 pl-11 flex items-center justify-between text-xs hover:bg-surface-light dark:hover:bg-surface-dark transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {lesson.type === 'youtube' || lesson.type === 'video' ? (
                            <PlayCircle className="w-4 h-4 text-primary" />
                          ) : (
                            <FileText className="w-4 h-4 text-muted-light" />
                          )}
                          <span className="text-ink-light dark:text-ink-dark font-medium">
                            {lIdx + 1}. {lesson.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-muted-light">
                          {lesson.isFreePreview && (
                            <Badge variant="primary" size="sm">
                              Preview
                            </Badge>
                          )}
                          <span>{formatDuration(lesson.durationSeconds)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Reviews Section */}
      <div className="space-y-6 border-t border-border-light dark:border-border-dark pt-8">
        <div>
          <h2 className="text-2xl font-serif font-bold text-ink-light dark:text-ink-dark">
            Student Reviews
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center text-amber-500">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
            <span className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark">
              {course.ratingAverage > 0 ? course.ratingAverage.toFixed(1) : '5.0'}
            </span>
            <span className="text-xs text-muted-light">
              based on {reviews.length} enrolled reviews
            </span>
          </div>
        </div>

        {/* Leave Review Form (Enrolled Students Only) */}
        {isEnrolled && (
          <Card className="space-y-4 bg-canvas-light/60 dark:bg-canvas-dark/60">
            <h4 className="font-serif font-bold text-sm text-ink-light dark:text-ink-dark">
              Leave your feedback
            </h4>

            {reviewSuccess && (
              <div className="p-3 bg-success-surface text-success text-xs rounded-md">
                Your review has been published. Thank you!
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-light">Your Rating:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReviewRating(s)}
                      className="p-1 text-amber-500 focus:outline-none"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          s <= reviewRating ? 'fill-amber-500' : 'text-border-light'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your perspective on the course pacing, project relevance, or instruction quality..."
                className="w-full p-3 text-xs bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark border border-border-light dark:border-border-dark rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
              />

              <Button
                type="submit"
                size="sm"
                variant="primary"
                isLoading={submittingReview}
                rightIcon={<Send className="w-3.5 h-3.5" />}
              >
                Submit Review
              </Button>
            </form>
          </Card>
        )}

        {/* Reviews List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.length === 0 ? (
            <p className="text-xs text-muted-light">No reviews posted yet. Be the first to review!</p>
          ) : (
            reviews.map((rev) => (
              <Card key={rev._id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-border-light dark:bg-border-dark flex items-center justify-center text-[10px] font-semibold text-ink-light dark:text-ink-dark">
                      {rev.userId?.avatarUrl ? (
                        <img
                          src={rev.userId.avatarUrl}
                          alt={rev.userId.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        rev.userId?.name?.charAt(0) || 'S'
                      )}
                    </div>
                    <span className="text-xs font-semibold text-ink-light dark:text-ink-dark">
                      {rev.userId?.name || 'Verified Student'}
                    </span>
                  </div>
                  <div className="flex items-center text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-500" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                  {rev.comment}
                </p>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

