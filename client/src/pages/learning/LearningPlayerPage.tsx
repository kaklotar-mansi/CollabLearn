import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { api } from '../../lib/api.js';
import { Button } from '../../components/ui/Button.js';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';
import { Input } from '../../components/ui/Input.js';
import {
  PlayCircle,
  CheckCircle2,
  Circle,
  FileText,
  ChevronLeft,
  ChevronRight,
  Bookmark as BookmarkIcon,
  MessageSquare,
  HelpCircle,
  Clock,
  Sparkles,
  Award,
  Loader2,
  Trash2,
  Send,
  Plus,
} from 'lucide-react';

interface PlayerLesson {
  _id: string;
  title: string;
  type: 'youtube' | 'video' | 'pdf' | 'text';
  youtubeVideoId?: string;
  contentUrl?: string;
  textContent?: string;
  durationSeconds: number;
  order: number;
  progress: {
    isCompleted: boolean;
    lastPositionSeconds: number;
  };
}

interface PlayerSection {
  _id: string;
  title: string;
  order: number;
  lessons: PlayerLesson[];
}

interface NoteItem {
  _id: string;
  content: string;
  timestampSeconds: number;
  createdAt: string;
}

interface BookmarkItem {
  _id: string;
  title: string;
  timestampSeconds: number;
}

export const LearningPlayerPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<{ title: string; category: string } | null>(null);
  const [sections, setSections] = useState<PlayerSection[]>([]);
  const [activeLesson, setActiveLesson] = useState<PlayerLesson | null>(null);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [isCourseCompleted, setIsCourseCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Tab State: 'overview' | 'notes' | 'bookmarks' | 'ai'
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'bookmarks' | 'ai'>('overview');

  // Notes & Bookmarks State
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [currentVideoTime, setCurrentVideoTime] = useState(0);

  // AI Doubt State
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLanguage, setAiLanguage] = useState<'en' | 'hi' | 'gu'>('en');

  const playerIframeRef = useRef<HTMLIFrameElement>(null);

  const fetchPlayerState = async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await api.get<{
        course: { title: string; category: string };
        sections: PlayerSection[];
        enrollment: {
          completionPercentage: number;
          isCompleted: boolean;
          lastAccessedLessonId?: string;
        };
      }>(`/learning/courses/${courseId}/player`);

      setCourse(res.course);
      setSections(res.sections || []);
      setCompletionPercentage(res.enrollment.completionPercentage);
      setIsCourseCompleted(res.enrollment.isCompleted);

      // Determine initial active lesson
      const allLessons = res.sections.flatMap((s) => s.lessons);
      const targetLesson =
        allLessons.find((l) => l._id === res.enrollment.lastAccessedLessonId) || allLessons[0];
      if (targetLesson) {
        setActiveLesson(targetLesson);
        setCurrentVideoTime(targetLesson.progress?.lastPositionSeconds || 0);
      }
    } catch {
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayerState();
  }, [courseId]);

  // Load Notes & Bookmarks whenever activeLesson changes
  useEffect(() => {
    if (!activeLesson) return;

    api
      .get<{ notes: NoteItem[] }>(`/learning/lessons/${activeLesson._id}/notes`)
      .then((res) => setNotes(res.notes || []))
      .catch(() => setNotes([]));

    api
      .get<{ bookmarks: BookmarkItem[] }>(`/learning/lessons/${activeLesson._id}/bookmarks`)
      .then((res) => setBookmarks(res.bookmarks || []))
      .catch(() => setBookmarks([]));
  }, [activeLesson]);

  const handleLessonSelect = (lesson: PlayerLesson) => {
    // Save progress on current lesson before switching
    if (activeLesson) {
      api.post(`/learning/courses/${courseId}/lessons/${activeLesson._id}/progress`, {
        lastPositionSeconds: currentVideoTime,
      }).catch(() => {});
    }

    setActiveLesson(lesson);
    setCurrentVideoTime(lesson.progress?.lastPositionSeconds || 0);
  };

  const handleToggleComplete = async () => {
    if (!activeLesson || !courseId) return;
    const nextCompletedState = !activeLesson.progress?.isCompleted;

    try {
      const res = await api.post<{
        completionPercentage: number;
        isCourseCompleted: boolean;
      }>(`/learning/courses/${courseId}/lessons/${activeLesson._id}/progress`, {
        isCompleted: nextCompletedState,
        lastPositionSeconds: currentVideoTime,
      });

      // Update local state
      setActiveLesson((prev) =>
        prev
          ? {
              ...prev,
              progress: { ...prev.progress, isCompleted: nextCompletedState },
            }
          : null
      );

      // Update section tree
      setSections((prev) =>
        prev.map((sec) => ({
          ...sec,
          lessons: sec.lessons.map((l) =>
            l._id === activeLesson._id
              ? { ...l, progress: { ...l.progress, isCompleted: nextCompletedState } }
              : l
          ),
        }))
      );

      setCompletionPercentage(res.completionPercentage);

      // Trigger Confetti Celebration if lesson newly completed
      if (nextCompletedState) {
        confetti({
          particleCount: res.isCourseCompleted ? 150 : 60,
          spread: 70,
          origin: { y: 0.7 },
        });
      }

      if (res.isCourseCompleted) {
        setIsCourseCompleted(true);
      }
    } catch {
      // error handling
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson || !courseId || !newNoteContent.trim()) return;

    try {
      const res = await api.post<{ note: NoteItem }>(
        `/learning/courses/${courseId}/lessons/${activeLesson._id}/notes`,
        {
          content: newNoteContent.trim(),
          timestampSeconds: Math.floor(currentVideoTime),
        }
      );
      setNotes((prev) => [...prev, res.note]);
      setNewNoteContent('');
    } catch {
      // handle error
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await api.delete(`/learning/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
    } catch {
      // handle error
    }
  };

  const handleAddBookmark = async () => {
    if (!activeLesson || !courseId) return;
    const title = prompt('Enter a label for this bookmark moment:');
    if (!title) return;

    try {
      const res = await api.post<{ bookmark: BookmarkItem }>(
        `/learning/courses/${courseId}/lessons/${activeLesson._id}/bookmarks`,
        {
          title,
          timestampSeconds: Math.floor(currentVideoTime),
        }
      );
      setBookmarks((prev) => [...prev, res.bookmark]);
    } catch {
      // handle error
    }
  };

  const handleDeleteBookmark = async (bId: string) => {
    try {
      await api.delete(`/learning/bookmarks/${bId}`);
      setBookmarks((prev) => prev.filter((b) => b._id !== bId));
    } catch {
      // handle error
    }
  };

  const [claimingCert, setClaimingCert] = useState(false);

  const handleClaimCertificate = async () => {
    if (!courseId) return;
    setClaimingCert(true);
    try {
      const res = await api.post<{ certificateCode: string }>(`/certificates/claim/${courseId}`);
      if (res?.certificateCode) {
        navigate(`/verify/${res.certificateCode}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Unable to generate certificate.');
    } finally {
      setClaimingCert(false);
    }
  };

  const handleSeekVideo = (seconds: number) => {
    setCurrentVideoTime(seconds);
    if (playerIframeRef.current && activeLesson?.youtubeVideoId) {
      // Send postMessage to YouTube IFrame API
      playerIframeRef.current.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: 'seekTo', args: [seconds, true] }),
        '*'
      );
    }
  };

  const handleAskAIDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim() || !courseId) return;

    setAiLoading(true);
    setAiResponse(null);

    try {
      const res = await api.post<{ answer: string; sources: any[] }>('/ai/doubt', {
        courseId,
        lessonId: activeLesson?._id,
        question: aiQuestion.trim(),
        language: aiLanguage,
      });
      setAiResponse(res.answer);
    } catch (err: any) {
      setAiResponse(err.message || 'AI service is currently answering questions in fallback mode.');
    } finally {
      setAiLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Find next and previous lesson
  const allLessons = sections.flatMap((s) => s.lessons);
  const currentIndex = allLessons.findIndex((l) => l._id === activeLesson?._id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-xs text-muted-light">Loading classroom workspace...</span>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-canvas-light text-ink-light dark:bg-canvas-dark dark:text-ink-dark">
      {/* 1. Main Stage / Content Area */}
      <div className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto max-w-5xl">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-light dark:border-border-dark pb-4">
          <div>
            <Link
              to={`/courses/${courseId}`}
              className="text-xs text-muted-light hover:text-primary transition-colors flex items-center gap-1 mb-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Back to Course Overview
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-ink-light dark:text-ink-dark">
              {activeLesson?.title || 'Lesson Player'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!prevLesson}
              onClick={() => prevLesson && handleLessonSelect(prevLesson)}
              leftIcon={<ChevronLeft className="w-4 h-4" />}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!nextLesson}
              onClick={() => nextLesson && handleLessonSelect(nextLesson)}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              Next
            </Button>
          </div>
        </div>

        {/* 100% Completion Certificate Claim Banner */}
        {(completionPercentage >= 100 || isCourseCompleted) && (
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-ink-light dark:text-ink-dark text-sm sm:text-base">
                  Curriculum 100% Completed!
                </h4>
                <p className="text-xs text-muted-light dark:text-muted-dark">
                  You have mastered all lessons in this curriculum. Generate your official verifiable PDF certificate now.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="sm"
              isLoading={claimingCert}
              onClick={handleClaimCertificate}
              className="flex-shrink-0"
            >
              <Award className="w-4 h-4 mr-1.5" /> Claim Certificate
            </Button>
          </div>
        )}

        {/* Media Canvas Container */}
        <div className="w-full rounded-lg overflow-hidden border border-border-light dark:border-border-dark bg-black shadow-card">
          {activeLesson?.type === 'youtube' && activeLesson.youtubeVideoId ? (
            <div className="relative aspect-video w-full">
              <iframe
                ref={playerIframeRef}
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${activeLesson.youtubeVideoId}?enablejsapi=1&autoplay=0&rel=0&modestbranding=1&start=${Math.floor(
                  activeLesson.progress?.lastPositionSeconds || 0
                )}`}
                title={activeLesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : activeLesson?.type === 'text' ? (
            <div className="p-8 bg-surface-light dark:bg-surface-dark min-h-[400px] prose dark:prose-invert max-w-none text-sm leading-relaxed">
              <h2 className="font-serif font-bold text-xl mb-4">{activeLesson.title}</h2>
              <div className="whitespace-pre-wrap font-sans text-muted-light dark:text-muted-dark">
                {activeLesson.textContent || 'No text notes provided for this lesson.'}
              </div>
            </div>
          ) : activeLesson?.type === 'pdf' ? (
            <div className="h-[600px] w-full bg-surface-light dark:bg-surface-dark p-4">
              <iframe
                src={activeLesson.contentUrl}
                className="w-full h-full rounded border border-border-light"
                title={activeLesson.title}
              />
            </div>
          ) : (
            <div className="aspect-video w-full flex items-center justify-center text-muted-light text-xs bg-surface-dark">
              No media attached to this lesson
            </div>
          )}
        </div>

        {/* Lesson Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-surface-light dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark">
          <div className="flex items-center gap-3">
            <Button
              variant={activeLesson?.progress?.isCompleted ? 'secondary' : 'primary'}
              size="sm"
              onClick={handleToggleComplete}
              leftIcon={
                activeLesson?.progress?.isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-success" />
                ) : (
                  <Circle className="w-4 h-4" />
                )
              }
            >
              {activeLesson?.progress?.isCompleted ? 'Completed' : 'Mark Lesson Complete'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleAddBookmark}
              leftIcon={<BookmarkIcon className="w-4 h-4" />}
            >
              Bookmark Timestamp
            </Button>
          </div>

          {isCourseCompleted && (
            <Link to={`/verify/${courseId}`}>
              <Badge variant="accent" size="md" className="cursor-pointer">
                <Award className="w-4 h-4 text-amber-700" />
                <span>Download Verified Certificate</span>
              </Badge>
            </Link>
          )}
        </div>

        {/* Tabbed Study Panes */}
        <div className="space-y-4">
          <div className="flex border-b border-border-light dark:border-border-dark gap-6 text-xs font-semibold uppercase tracking-wider">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 border-b-2 -mb-px transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-muted-light hover:text-ink-light'
              }`}
            >
              Lesson Notes & Resources
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`pb-3 border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                activeTab === 'notes'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-muted-light hover:text-ink-light'
              }`}
            >
              <span>Personal Notes</span>
              <span className="w-4 h-4 rounded-full bg-border-light dark:bg-border-dark text-[10px] flex items-center justify-center font-mono">
                {notes.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`pb-3 border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                activeTab === 'bookmarks'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-muted-light hover:text-ink-light'
              }`}
            >
              <span>Bookmarks</span>
              <span className="w-4 h-4 rounded-full bg-border-light dark:bg-border-dark text-[10px] flex items-center justify-center font-mono">
                {bookmarks.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`pb-3 border-b-2 -mb-px transition-colors flex items-center gap-1.5 ${
                activeTab === 'ai'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-muted-light hover:text-ink-light'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>Ask AI Doubt (RAG)</span>
            </button>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <Card className="space-y-3">
              <h4 className="font-serif font-bold text-sm text-ink-light dark:text-ink-dark">
                Official Syllabus Notes
              </h4>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed whitespace-pre-wrap">
                {activeLesson?.textContent ||
                  'No supplementary text attached to this lesson. Focus on the video instruction and code walkthrough.'}
              </p>
            </Card>
          )}

          {/* Tab 2: Personal Notes with Seekable Timestamps */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <form onSubmit={handleAddNote} className="space-y-2">
                <textarea
                  rows={2}
                  required
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="Record an insight, code syntax, or query at the current playback position..."
                  className="w-full p-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-light">
                    Will tag at current playback moment:{' '}
                    <strong>{formatTime(currentVideoTime)}</strong>
                  </span>
                  <Button
                    type="submit"
                    size="sm"
                    variant="primary"
                    leftIcon={<Plus className="w-3.5 h-3.5" />}
                  >
                    Save Note
                  </Button>
                </div>
              </form>

              <div className="space-y-2">
                {notes.length === 0 ? (
                  <p className="text-xs text-muted-light italic">
                    No personal notes added for this lesson yet.
                  </p>
                ) : (
                  notes.map((note) => (
                    <Card key={note._id} className="p-3 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => handleSeekVideo(note.timestampSeconds)}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-primary dark:text-primary-dark font-semibold hover:underline"
                        >
                          <Clock className="w-3 h-3" />
                          <span>{formatTime(note.timestampSeconds)}</span>
                        </button>
                        <p className="text-xs text-ink-light dark:text-ink-dark leading-relaxed">
                          {note.content}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteNote(note._id)}
                        className="text-muted-light hover:text-danger p-1"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </Card>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Bookmarks */}
          {activeTab === 'bookmarks' && (
            <div className="space-y-2">
              {bookmarks.length === 0 ? (
                <p className="text-xs text-muted-light italic">
                  No bookmarks saved for this lesson.
                </p>
              ) : (
                bookmarks.map((bm) => (
                  <Card key={bm._id} className="p-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleSeekVideo(bm.timestampSeconds)}
                      className="flex items-center gap-2 text-xs font-semibold text-ink-light dark:text-ink-dark hover:text-primary"
                    >
                      <BookmarkIcon className="w-3.5 h-3.5 text-accent" />
                      <span>{bm.title}</span>
                      <span className="font-mono text-muted-light text-[11px]">
                        ({formatTime(bm.timestampSeconds)})
                      </span>
                    </button>
                    <button
                      onClick={() => handleDeleteBookmark(bm._id)}
                      className="text-muted-light hover:text-danger p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* Tab 4: AI Doubt Solver (RAG) */}
          {activeTab === 'ai' && (
            <Card className="space-y-4 bg-canvas-light/60 dark:bg-canvas-dark/60">
              <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h4 className="font-serif font-bold text-sm text-ink-light dark:text-ink-dark">
                    Course-Grounded Doubt Solver
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-light">Language:</span>
                  <select
                    value={aiLanguage}
                    onChange={(e) => setAiLanguage(e.target.value as any)}
                    className="h-7 px-2 text-xs bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded text-ink-light dark:text-ink-dark"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="gu">ગુજરાતી (Gujarati)</option>
                  </select>
                </div>
              </div>

              <form onSubmit={handleAskAIDoubt} className="space-y-3">
                <textarea
                  rows={3}
                  required
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ask a conceptual or technical question grounded specifically in this lesson..."
                  className="w-full p-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    variant="primary"
                    isLoading={aiLoading}
                    rightIcon={<Send className="w-3.5 h-3.5" />}
                  >
                    Solve Doubt
                  </Button>
                </div>
              </form>

              {aiResponse && (
                <div className="p-4 bg-surface-light dark:bg-surface-dark border border-primary/20 rounded-md space-y-2 text-xs">
                  <span className="font-semibold text-primary dark:text-primary-dark">
                    Grounded Resolution:
                  </span>
                  <p className="leading-relaxed whitespace-pre-wrap text-ink-light dark:text-ink-dark">
                    {aiResponse}
                  </p>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* 2. Right Sidebar: Syllabus Tree & Course Progress */}
      <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6 space-y-6 shrink-0">
        <div className="space-y-2 border-b border-border-light dark:border-border-dark pb-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-light">
            Syllabus Navigation
          </span>
          <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark truncate">
            {course?.title}
          </h3>

          {/* Course Progress Meter */}
          <div className="pt-2 space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-muted-light">Curriculum Progress</span>
              <span className="text-primary dark:text-primary-dark">
                {completionPercentage}%
              </span>
            </div>
            <div className="w-full h-2 bg-canvas-light dark:bg-canvas-dark rounded-full overflow-hidden border border-border-light dark:border-border-dark">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${Math.max(4, completionPercentage)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Section Modules & Lessons Accordion */}
        <div className="space-y-4">
          {sections.map((section, sIdx) => (
            <div key={section._id} className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-light">
                <span>
                  SECTION {sIdx + 1}: {section.title}
                </span>
                <span>{section.lessons?.length || 0}</span>
              </div>

              <div className="space-y-1">
                {section.lessons?.map((lesson, lIdx) => {
                  const isActive = lesson._id === activeLesson?._id;
                  const isDone = lesson.progress?.isCompleted;

                  return (
                    <button
                      key={lesson._id}
                      type="button"
                      onClick={() => handleLessonSelect(lesson)}
                      className={`w-full p-2.5 rounded-md text-left text-xs flex items-center justify-between transition-colors border ${
                        isActive
                          ? 'border-primary bg-primary-surface dark:bg-primary-darkSurface text-primary font-semibold'
                          : 'border-transparent hover:bg-canvas-light text-ink-light dark:text-ink-dark'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-border-light shrink-0" />
                        )}
                        <span className="truncate">
                          {lIdx + 1}. {lesson.title}
                        </span>
                      </div>

                      <div className="shrink-0 flex items-center gap-1 text-[11px] text-muted-light">
                        {lesson.type === 'youtube' || lesson.type === 'video' ? (
                          <PlayCircle className="w-3.5 h-3.5" />
                        ) : (
                          <FileText className="w-3.5 h-3.5" />
                        )}
                        <span>{Math.round(lesson.durationSeconds / 60)}m</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

