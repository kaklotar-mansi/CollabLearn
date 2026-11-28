import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { Badge } from '../../components/ui/Badge.js';
import {
  LayoutDashboard,
  Plus,
  BookOpen,
  Users,
  Star,
  CheckCircle2,
  XCircle,
  Edit,
  Trash2,
  PlusCircle,
  Video,
  FileText,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface TeacherCourse {
  _id: string;
  title: string;
  slug: string;
  category: string;
  level: string;
  price: number;
  isPublished: boolean;
  enrollmentCount: number;
  ratingAverage: number;
  createdAt: string;
}

export const TeacherDashboardPage: React.FC = () => {
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Course Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced' | 'all'>('all');
  const [price, setPrice] = useState(0);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [outcomes, setOutcomes] = useState('');
  const [prerequisites, setPrerequisites] = useState('');
  const [submittingCourse, setSubmittingCourse] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Section / Lesson Modal State
  const [activeCourseForSection, setActiveCourseForSection] = useState<TeacherCourse | null>(null);
  const [sectionTitle, setSectionTitle] = useState('');
  const [addingSection, setAddingSection] = useState(false);

  const fetchTeacherCourses = async () => {
    setLoading(true);
    try {
      // In production/dev, fetch all courses or instructor filtered
      const res = await api.get<{ courses: TeacherCourse[] }>('/courses?limit=50');
      setCourses(res.courses || []);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title || !description) {
      setFormError('Please enter both title and description.');
      return;
    }

    setSubmittingCourse(true);
    try {
      await api.post('/courses', {
        title,
        description,
        category,
        level,
        price: Number(price),
        thumbnailUrl: thumbnailUrl || undefined,
        outcomes: outcomes.split('\n').filter(Boolean),
        prerequisites: prerequisites.split('\n').filter(Boolean),
        isPublished: true, // auto-publish for ease
      });

      setIsCreateOpen(false);
      setTitle('');
      setDescription('');
      setThumbnailUrl('');
      setOutcomes('');
      setPrerequisites('');
      fetchTeacherCourses();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create course.');
    } finally {
      setSubmittingCourse(false);
    }
  };

  const handleTogglePublish = async (course: TeacherCourse) => {
    try {
      await api.put(`/courses/${course._id}`, {
        isPublished: !course.isPublished,
      });
      fetchTeacherCourses();
    } catch {
      // ignore
    }
  };

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourseForSection || !sectionTitle) return;

    setAddingSection(true);
    try {
      await api.post(`/courses/${activeCourseForSection._id}/sections`, {
        title: sectionTitle,
        order: 1,
      });
      setSectionTitle('');
      setActiveCourseForSection(null);
      alert('Section created successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to add section');
    } finally {
      setAddingSection(false);
    }
  };

  const totalEnrollments = courses.reduce((acc, c) => acc + (c.enrollmentCount || 0), 0);
  const avgRating =
    courses.length > 0
      ? (courses.reduce((acc, c) => acc + (c.ratingAverage || 0), 0) / courses.length).toFixed(1)
      : '5.0';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Editorial Header */}
      <div className="border-b border-border-light dark:border-border-dark pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
            Faculty Management
          </span>
          <h1 className="text-3xl font-serif font-bold text-ink-light dark:text-ink-dark">
            Teacher Studio
          </h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
            Author courses, publish verified video curricula, and manage syllabus modules.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsCreateOpen(true)}
        >
          Create New Course
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-primary-surface dark:bg-primary-darkSurface border border-primary/20 flex items-center justify-center text-primary">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-muted-light">Authored Curricula</span>
            <p className="font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
              {courses.length}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-accent-surface dark:bg-accent-darkSurface border border-accent/20 flex items-center justify-center text-amber-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-muted-light">Total Students</span>
            <p className="font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
              {totalEnrollments}
            </p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-success-surface dark:bg-success/20 border border-success/20 flex items-center justify-center text-success">
            <Star className="w-5 h-5 fill-success/20" />
          </div>
          <div>
            <span className="text-xs text-muted-light">Average Feedback</span>
            <p className="font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
              {avgRating} / 5.0
            </p>
          </div>
        </Card>
      </div>

      {/* Course Management Table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
            Course Portfolio
          </h3>
          <span className="text-xs text-muted-light">{courses.length} curricula listed</span>
        </div>

        {loading ? (
          <div className="p-12 text-center space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
            <p className="text-xs text-muted-light">Loading course portfolio...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-muted-light mx-auto" />
            <p className="text-xs text-muted-light">You have not created any courses yet.</p>
            <Button size="sm" variant="outline" onClick={() => setIsCreateOpen(true)}>
              Draft Your First Course
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-light/60 dark:bg-canvas-dark/60 text-muted-light uppercase tracking-wider font-semibold border-b border-border-light dark:border-border-dark">
                <tr>
                  <th className="py-3 px-4">Title & Track</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Tuition</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark">
                {courses.map((course) => (
                  <tr
                    key={course._id}
                    className="hover:bg-canvas-light/30 dark:hover:bg-canvas-dark/30 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/courses/${course.slug || course._id}`}
                        className="font-medium text-ink-light dark:text-ink-dark hover:text-primary transition-colors block"
                      >
                        {course.title}
                      </Link>
                      <span className="text-[11px] text-muted-light">{course.category}</span>
                    </td>
                    <td className="py-3.5 px-4 capitalize">{course.level}</td>
                    <td className="py-3.5 px-4 font-semibold">
                      {course.price === 0 ? 'Free' : `₹${course.price}`}
                    </td>
                    <td className="py-3.5 px-4">{course.enrollmentCount}</td>
                    <td className="py-3.5 px-4 font-semibold">
                      ★ {course.ratingAverage > 0 ? course.ratingAverage.toFixed(1) : '5.0'}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleTogglePublish(course)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${
                          course.isPublished
                            ? 'bg-success-surface text-success border-success/30'
                            : 'bg-muted-light/10 text-muted-light border-border-light'
                        }`}
                      >
                        {course.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => setActiveCourseForSection(course)}
                        className="p-1 hover:text-primary transition-colors text-muted-light"
                        title="Add Section"
                      >
                        <PlusCircle className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/courses/${course.slug || course._id}`}
                        className="p-1 hover:text-primary transition-colors text-muted-light inline-block"
                        title="View Course"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal: Create Course */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-ink-light/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <Card className="max-w-2xl w-full p-6 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-3">
              <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark">
                Create New Academic Curriculum
              </h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-muted-light hover:text-ink-light"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-danger-surface text-danger text-xs rounded-md flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCourse} className="space-y-4 text-xs">
              <Input
                label="Course Title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Distributed Consensus & Raft in Go"
              />

              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline the curriculum scope, learning philosophy, and goals..."
                  className="w-full p-2.5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Programming">Programming</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Career & Aptitude">Career & Aptitude</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                    Difficulty Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as any)}
                    className="w-full h-10 px-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark"
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <Input
                  label="Price (₹ INR, 0 for Free)"
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>

              <Input
                label="Thumbnail URL (Optional)"
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                    Learning Outcomes (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={outcomes}
                    onChange={(e) => setOutcomes(e.target.value)}
                    placeholder="Understand leader election&#10;Implement log replication"
                    className="w-full p-2.5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                    Prerequisites (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={prerequisites}
                    onChange={(e) => setPrerequisites(e.target.value)}
                    placeholder="Basic Go syntax&#10;Familiarity with concurrency"
                    className="w-full p-2.5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border-light dark:border-border-dark">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={submittingCourse}>
                  Publish Course
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Modal: Quick Add Section */}
      {activeCourseForSection && (
        <div className="fixed inset-0 z-50 bg-ink-light/50 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-6 space-y-4">
            <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
              Add Section to "{activeCourseForSection.title}"
            </h3>

            <form onSubmit={handleAddSection} className="space-y-4 text-xs">
              <Input
                label="Section Title"
                required
                value={sectionTitle}
                onChange={(e) => setSectionTitle(e.target.value)}
                placeholder="e.g. Chapter 1: Protocol Foundations"
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setActiveCourseForSection(null)}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={addingSection}>
                  Add Section
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

