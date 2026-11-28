import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { BookOpen, PlayCircle, Award, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';

interface EnrolledCourseItem {
  _id: string;
  courseId: {
    _id: string;
    title: string;
    slug: string;
    category: string;
    thumbnailUrl?: string;
    instructorId?: {
      name: string;
    };
  };
  completionPercentage: number;
  isCompleted: boolean;
  lastAccessedLessonId?: string;
  enrolledAt: string;
}

export const MyLearningPage: React.FC = () => {
  const [enrollments, setEnrollments] = useState<EnrolledCourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ enrollments: EnrolledCourseItem[] }>('/courses/my-learning')
      .then((res) => {
        setEnrollments(res.enrollments || []);
      })
      .catch(() => {
        setEnrollments([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-border-light dark:border-border-dark pb-6 space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
          Student Portal
        </span>
        <h1 className="text-3xl font-serif font-bold text-ink-light dark:text-ink-dark">
          My Active Curricula
        </h1>
        <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
          Resume your video lectures, review timestamped notes, and complete evaluated quizzes.
        </p>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-xs text-muted-light">Loading enrolled curricula...</span>
        </div>
      ) : enrollments.length === 0 ? (
        <Card className="text-center py-16 space-y-4">
          <BookOpen className="w-10 h-10 text-muted-light mx-auto" />
          <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark">
            You haven't enrolled in any curricula yet
          </h3>
          <p className="text-xs text-muted-light max-w-md mx-auto leading-relaxed">
            Browse our catalog of verified educational tracks in web development, data science, and core systems.
          </p>
          <Link to="/courses">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Explore Verified Courses
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((item) => {
            const course = item.courseId;
            if (!course) return null;

            return (
              <Card key={item._id} className="flex flex-col justify-between p-0 overflow-hidden">
                <div>
                  <div className="h-36 bg-primary-surface dark:bg-primary-darkSurface border-b border-border-light dark:border-border-dark relative flex items-center justify-center overflow-hidden">
                    {course.thumbnailUrl ? (
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-4 w-full h-full flex flex-col justify-between">
                        <Badge variant="primary" size="sm">
                          {course.category}
                        </Badge>
                        <span className="text-xs font-serif italic text-muted-light">
                          Enrolled Track
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-4">
                    <div>
                      <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-xs text-muted-light mt-1">
                        Instructor: {course.instructorId?.name || 'Academic Faculty'}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-light">Progress</span>
                        <span className="text-ink-light dark:text-ink-dark">
                          {Math.round(item.completionPercentage)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-canvas-light dark:bg-canvas-dark rounded-full overflow-hidden border border-border-light dark:border-border-dark">
                        <div
                          className="h-full bg-primary transition-all duration-300"
                          style={{ width: `${Math.max(4, item.completionPercentage)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center gap-2">
                  <Link to={`/learn/${course._id}`} className="flex-1">
                    <Button
                      fullWidth
                      variant="primary"
                      size="sm"
                      leftIcon={<PlayCircle className="w-4 h-4" />}
                    >
                      {item.isCompleted ? 'Review Course' : 'Continue Learning'}
                    </Button>
                  </Link>
                  {item.isCompleted && (
                    <Link to={`/verify/${item._id}`}>
                      <Button variant="outline" size="sm" aria-label="View Certificate">
                        <Award className="w-4 h-4 text-accent" />
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

