import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Input } from '../../components/ui/Input.js';
import {
  Sparkles,
  Camera,
  BookOpen,
  FileText,
  UploadCloud,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Loader2,
  Send,
  Layers,
} from 'lucide-react';

export const AIDoubtSolverPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'text' | 'image' | 'summarize' | 'quizGen' | 'recommendations'>('text');
  const [courses, setCourses] = useState<any[]>([]);

  // Text Doubt State
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [textQuestion, setTextQuestion] = useState('');
  const [textLanguage, setTextLanguage] = useState<'en' | 'hi' | 'gu'>('en');
  const [textAnswer, setTextAnswer] = useState<any | null>(null);
  const [textLoading, setTextLoading] = useState(false);

  // Image Doubt State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageSolution, setImageSolution] = useState<any | null>(null);
  const [imageLoading, setImageLoading] = useState(false);

  // Summarize State
  const [notesToSummarize, setNotesToSummarize] = useState('');
  const [summaryResult, setSummaryResult] = useState<any | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Quiz Generator State
  const [quizNotes, setQuizNotes] = useState('');
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [quizGenLoading, setQuizGenLoading] = useState(false);

  // Recommendations State
  const [recommendations, setRecommendations] = useState<any | null>(null);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => {
    api.get('/courses?limit=20').then((res) => {
      setCourses(res.courses || []);
      if (res.courses?.[0]) setSelectedCourseId(res.courses[0]._id);
    });
  }, []);

  const handleTextDoubtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textQuestion.trim() || !selectedCourseId) return;

    setTextLoading(true);
    setTextAnswer(null);

    try {
      const res = await api.post('/ai/doubt', {
        courseId: selectedCourseId,
        question: textQuestion.trim(),
        language: textLanguage,
      });
      setTextAnswer(res);
    } catch (err: any) {
      setTextAnswer({
        answer: err.message || 'AI service temporarily unavailable.',
        sources: [],
      });
    } finally {
      setTextLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setImageSolution(null);
    }
  };

  const handleImageDoubtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) return;

    setImageLoading(true);
    setImageSolution(null);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('language', textLanguage);

      const res = await api.post('/ai/image-doubt', formData);
      setImageSolution(res);
    } catch (err: any) {
      setImageSolution({
        extractedText: 'Error parsing image.',
        solution: err.message || 'Failed to process image doubt.',
      });
    } finally {
      setImageLoading(false);
    }
  };

  const handleSummarizeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesToSummarize.trim()) return;

    setSummaryLoading(true);
    setSummaryResult(null);

    try {
      const res = await api.post('/ai/summarize', {
        textContent: notesToSummarize.trim(),
        language: textLanguage,
      });
      setSummaryResult(res);
    } catch {
      // error
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleQuizGenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizNotes.trim()) return;

    setQuizGenLoading(true);
    setGeneratedQuestions([]);

    try {
      const res = await api.post('/ai/generate-quiz', {
        content: quizNotes.trim(),
        numQuestions: 5,
      });
      setGeneratedQuestions(res.questions || []);
    } catch {
      // error
    } finally {
      setQuizGenLoading(false);
    }
  };

  const loadRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await api.get('/ai/recommendations');
      setRecommendations(res);
    } catch {
      // error
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'recommendations') {
      loadRecommendations();
    }
  }, [activeTab]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Editorial Header */}
      <div className="border-b border-border-light dark:border-border-dark pb-6 space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="primary" size="sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curriculum-Grounded AI Engine</span>
          </Badge>
          <span className="text-xs text-muted-light font-mono">Gemini & Ollama RAG</span>
        </div>
        <h1 className="text-3xl font-serif font-bold text-ink-light dark:text-ink-dark">
          CollabLearn AI Academic Center
        </h1>
        <p className="text-xs text-muted-light dark:text-muted-dark max-w-2xl leading-relaxed">
          Course-grounded doubt resolution, handwritten and code image OCR analysis, smart active recall flashcard generation, and automated quiz authoring.
        </p>
      </div>

      {/* Feature Tabs */}
      <div className="flex border-b border-border-light dark:border-border-dark gap-6 text-xs font-semibold uppercase tracking-wider overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('text')}
          className={`pb-3 border-b-2 -mb-px transition-colors whitespace-nowrap ${
            activeTab === 'text'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          Course Doubt Solver (RAG)
        </button>
        <button
          onClick={() => setActiveTab('image')}
          className={`pb-3 border-b-2 -mb-px transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'image'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Image & Code OCR</span>
        </button>
        <button
          onClick={() => setActiveTab('summarize')}
          className={`pb-3 border-b-2 -mb-px transition-colors whitespace-nowrap ${
            activeTab === 'summarize'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          Summarizer & Flashcards
        </button>
        <button
          onClick={() => setActiveTab('quizGen')}
          className={`pb-3 border-b-2 -mb-px transition-colors whitespace-nowrap ${
            activeTab === 'quizGen'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          AI Quiz Generator
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`pb-3 border-b-2 -mb-px transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'recommendations'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-light hover:text-ink-light'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5 text-accent" />
          <span>Weak Topic Insights</span>
        </button>
      </div>

      {/* TAB 1: Grounded RAG Doubt Solver */}
      {activeTab === 'text' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <Card className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-light">
                  Target Curriculum & Language
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-light">Language:</span>
                  <select
                    value={textLanguage}
                    onChange={(e) => setTextLanguage(e.target.value as any)}
                    className="h-8 px-2 text-xs bg-surface-light dark:bg-surface-dark border border-border-light rounded text-ink-light dark:text-ink-dark"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="gu">ગુજરાતી (Gujarati)</option>
                  </select>
                </div>
              </div>

              <form onSubmit={handleTextDoubtSubmit} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                    Select Enrolled Course
                  </label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full h-10 px-3 bg-surface-light dark:bg-surface-dark border border-border-light rounded-md text-ink-light dark:text-ink-dark"
                  >
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title} ({c.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-light">
                    Your Question
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={textQuestion}
                    onChange={(e) => setTextQuestion(e.target.value)}
                    placeholder="e.g. Why does React use a virtual DOM instead of mutating the browser DOM directly? How does the reconciler compute the diff?"
                    className="w-full p-3 bg-surface-light dark:bg-surface-dark border border-border-light rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="md"
                    variant="primary"
                    isLoading={textLoading}
                    rightIcon={<Send className="w-4 h-4" />}
                  >
                    Resolve with Course Context
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {textAnswer ? (
              <Card className="space-y-4 border-l-4 border-l-primary">
                <div>
                  <Badge variant="primary" size="sm">
                    Grounded Resolution
                  </Badge>
                  <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark mt-1">
                    Academic Explanation
                  </h3>
                </div>

                <p className="text-xs text-ink-light dark:text-ink-dark leading-relaxed whitespace-pre-wrap">
                  {textAnswer.answer}
                </p>

                {textAnswer.sources?.length > 0 && (
                  <div className="pt-3 border-t border-border-light dark:border-border-dark space-y-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-light">
                      Referenced Lesson Chunks:
                    </span>
                    <div className="space-y-1 text-xs">
                      {textAnswer.sources.map((s: any, idx: number) => (
                        <div key={idx} className="p-2 bg-canvas-light rounded border border-border-light text-[11px]">
                          <strong className="block text-primary">{s.lessonTitle}</strong>
                          <span className="text-muted-light italic">"{s.snippet}"</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-8 text-center text-muted-light space-y-2">
                <Sparkles className="w-8 h-8 mx-auto text-primary opacity-50" />
                <h4 className="font-serif font-bold text-sm text-ink-light dark:text-ink-dark">
                  Grounded Doubt Solver Ready
                </h4>
                <p className="text-xs leading-relaxed">
                  Queries are matched against the course's verified lessons and transcripts, eliminating hallucinations and ensuring syllabus consistency.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Image & Code OCR */}
      {activeTab === 'image' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-6">
            <Card className="space-y-4">
              <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
                Upload Problem Photo or Code Screenshot
              </h3>
              <p className="text-xs text-muted-light">
                Our Tesseract.js engine will extract the problem formulation or code and dispatch it to the AI for step-by-step resolution.
              </p>

              <form onSubmit={handleImageDoubtSubmit} className="space-y-4">
                <div className="border-2 border-dashed border-border-light dark:border-border-dark rounded-lg p-6 text-center space-y-3">
                  {imagePreview ? (
                    <div className="relative aspect-video max-h-60 mx-auto rounded overflow-hidden">
                      <img src={imagePreview} alt="Upload preview" className="w-full h-full object-contain" />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <UploadCloud className="w-8 h-8 text-muted-light mx-auto" />
                      <p className="text-xs font-medium">Click to select photo or screenshot</p>
                      <p className="text-[11px] text-muted-light">PNG, JPG, WEBP up to 5MB</p>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full text-xs text-muted-light file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary-surface file:text-primary hover:file:bg-primary-hover/20 cursor-pointer"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="md"
                    variant="primary"
                    disabled={!imageFile}
                    isLoading={imageLoading}
                  >
                    Extract & Solve Step-by-Step
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {imageSolution ? (
              <Card className="space-y-4">
                <div className="p-3 bg-canvas-light rounded border border-border-light space-y-1">
                  <span className="text-[11px] font-mono font-semibold uppercase text-muted-light">
                    Tesseract.js OCR Extracted Text:
                  </span>
                  <p className="text-xs font-mono text-ink-light whitespace-pre-wrap">
                    {imageSolution.extractedText}
                  </p>
                </div>

                <div className="space-y-2">
                  <Badge variant="accent" size="sm">
                    Step-by-Step Solution
                  </Badge>
                  <p className="text-xs text-ink-light leading-relaxed whitespace-pre-wrap">
                    {imageSolution.solution}
                  </p>
                </div>
              </Card>
            ) : (
              <Card className="p-8 text-center text-muted-light space-y-2">
                <Camera className="w-8 h-8 mx-auto text-muted-light" />
                <h4 className="font-serif font-bold text-sm text-ink-light">
                  Awaiting Image Input
                </h4>
                <p className="text-xs">
                  Upload a photo of handwritten equations, textbook algorithms, or runtime terminal tracebacks.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Summarizer & Flashcards */}
      {activeTab === 'summarize' && (
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
              Summarize Lesson & Extract Flashcards
            </h3>
            <form onSubmit={handleSummarizeSubmit} className="space-y-4">
              <textarea
                rows={5}
                required
                value={notesToSummarize}
                onChange={(e) => setNotesToSummarize(e.target.value)}
                placeholder="Paste lesson transcript, lecture notes, or textbook chapter here..."
                className="w-full p-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <div className="flex justify-end">
                <Button type="submit" size="md" variant="primary" isLoading={summaryLoading}>
                  Generate Summary & Flashcards
                </Button>
              </div>
            </form>
          </Card>

          {summaryResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="space-y-3">
                <h4 className="font-serif font-bold text-base text-ink-light">Executive Summary</h4>
                <p className="text-xs text-muted-light leading-relaxed">{summaryResult.summary}</p>
                <div className="pt-3 border-t border-border-light space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase text-muted-light">Key Principles:</span>
                  <ul className="space-y-1 text-xs text-ink-light">
                    {summaryResult.keyPoints?.map((kp: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              <Card className="space-y-3">
                <h4 className="font-serif font-bold text-base text-ink-light">Active Recall Flashcards</h4>
                <div className="space-y-3">
                  {summaryResult.flashcards?.map((fc: any, idx: number) => (
                    <div key={idx} className="p-3 bg-canvas-light rounded border border-border-light space-y-1">
                      <span className="font-semibold text-primary text-xs">Q: {fc.question}</span>
                      <p className="text-xs text-muted-light">A: {fc.answer}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AI Quiz Generator */}
      {activeTab === 'quizGen' && (
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="border-b border-border-light pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Instructor Studio Tool</span>
              <h3 className="font-serif font-bold text-lg text-ink-light mt-0.5">
                Generate Evaluated Quiz Questions from Lesson Notes
              </h3>
            </div>

            <form onSubmit={handleQuizGenSubmit} className="space-y-4">
              <textarea
                rows={5}
                required
                value={quizNotes}
                onChange={(e) => setQuizNotes(e.target.value)}
                placeholder="Paste the curriculum notes from which you wish to derive 5 rigorous questions..."
                className="w-full p-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light rounded-md text-ink-light"
              />
              <div className="flex justify-end">
                <Button type="submit" size="md" variant="primary" isLoading={quizGenLoading}>
                  Generate Multiple Choice Battery
                </Button>
              </div>
            </form>
          </Card>

          {generatedQuestions.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-base text-ink-light">Generated MCQs Preview</h4>
              {generatedQuestions.map((q, idx) => (
                <Card key={idx} className="space-y-3 p-4">
                  <div className="flex justify-between items-start">
                    <span className="font-semibold text-sm text-ink-light">
                      {idx + 1}. {q.questionText}
                    </span>
                    <Badge variant="outline" size="sm">10 pts</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options?.map((opt: string, oIdx: number) => {
                      const isCorrect = q.correctOptionIndices?.includes(oIdx);
                      return (
                        <div
                          key={oIdx}
                          className={`p-2 rounded border ${
                            isCorrect ? 'bg-success-surface border-success text-success font-medium' : 'bg-surface-light border-border-light text-muted-light'
                          }`}
                        >
                          {opt} {isCorrect && '✓'}
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && (
                    <p className="text-[11px] text-muted-light italic pt-1">
                      Explanation: {q.explanation}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Weak Topic Insights & Recommendations */}
      {activeTab === 'recommendations' && (
        <div className="space-y-6">
          {recLoading ? (
            <div className="py-12 text-center space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
              <p className="text-xs text-muted-light">Analyzing quiz attempts and curriculum progress...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="space-y-4">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-accent" />
                  <h3 className="font-serif font-bold text-base text-ink-light">Weak Topic Areas Identified</h3>
                </div>

                {recommendations?.weakTopics?.length > 0 ? (
                  <ul className="space-y-2 text-xs">
                    {recommendations.weakTopics.map((topic: string, idx: number) => (
                      <li key={idx} className="p-2.5 bg-danger-surface text-danger rounded border border-danger/30 flex items-center justify-between">
                        <span>{topic}</span>
                        <span className="text-[10px] uppercase font-bold">Needs Review</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-4 bg-success-surface text-success rounded text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Great performance! No significant weak topics identified in recent evaluations.</span>
                  </div>
                )}
              </Card>

              <Card className="space-y-4">
                <h3 className="font-serif font-bold text-base text-ink-light">Recommended Next Curricula</h3>
                <div className="space-y-3">
                  {recommendations?.suggestedCourses?.map((sc: any) => (
                    <div key={sc._id} className="p-3 bg-canvas-light rounded border border-border-light flex items-center justify-between text-xs">
                      <div>
                        <strong className="block text-ink-light">{sc.title}</strong>
                        <span className="text-muted-light text-[11px]">{sc.category} &bull; ★ {sc.ratingAverage}</span>
                      </div>
                      <a href={`/courses/${sc.slug || sc._id}`} className="text-primary font-semibold hover:underline flex items-center gap-1">
                        View <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
