import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { CourseCard, CourseCardData } from '../../components/course/CourseCard.js';
import { Input } from '../../components/ui/Input.js';
import { Button } from '../../components/ui/Button.js';
import { Card } from '../../components/ui/Card.js';
import { Search, Filter, SlidersHorizontal, BookOpen, Loader2 } from 'lucide-react';

export const CourseCatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState<CourseCardData[]>([]);
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filter states initialized from searchParams
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const level = searchParams.get('level') || 'all';
  const price = searchParams.get('price') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [localSearch, setLocalSearch] = useState(search);

  const categories = [
    'All Categories',
    'Web Development',
    'Programming',
    'Data Science',
    'Computer Science',
    'Career & Aptitude',
    'Design & Skills',
  ];

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category && category !== 'All Categories') params.set('category', category);
      if (level && level !== 'all') params.set('level', level);
      if (price) params.set('price', price);
      if (sort) params.set('sort', sort);
      params.set('page', page.toString());
      params.set('limit', '12');

      const res = await api.get<{
        courses: CourseCardData[];
        totalCourses: number;
        totalPages: number;
        currentPage: number;
      }>(`/courses?${params.toString()}`);

      setCourses(res.courses || []);
      setTotalCourses(res.totalCourses || 0);
      setTotalPages(res.totalPages || 1);
    } catch {
      setCourses([]);
      setTotalCourses(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [search, category, level, price, sort, page]);

  const updateFilter = (key: string, value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value && value !== 'all' && value !== 'All Categories') {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    nextParams.set('page', '1'); // reset page
    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('search', localSearch.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Editorial Header */}
      <div className="border-b border-border-light dark:border-border-dark pb-6 space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
          Academic Catalog
        </span>
        <h1 className="text-3xl font-serif font-bold text-ink-light dark:text-ink-dark">
          Verified Online Curricula
        </h1>
        <p className="text-xs text-muted-light dark:text-muted-dark max-w-2xl leading-relaxed">
          Rigorous courses curated with embeddable instruction, timestamped study notes, code assignments, and conceptual quizzes.
        </p>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="w-full md:w-96">
          <Input
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search curricula by title, instructor, or topic..."
            leftIcon={<Search className="w-4 h-4" />}
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Level Filter */}
          <select
            value={level}
            onChange={(e) => updateFilter('level', e.target.value)}
            className="h-10 px-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          {/* Price Filter */}
          <select
            value={price}
            onChange={(e) => updateFilter('price', e.target.value)}
            className="h-10 px-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">All Pricing</option>
            <option value="free">Free Courses</option>
            <option value="paid">Paid Courses</option>
          </select>

          {/* Sort Filter */}
          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="h-10 px-3 text-xs bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="newest">Recently Published</option>
            <option value="popular">Most Enrolled</option>
            <option value="highest-rated">Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Horizontal Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = (!category && cat === 'All Categories') || category === cat;
          return (
            <button
              key={cat}
              onClick={() => updateFilter('category', cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap border transition-colors ${
                isSelected
                  ? 'bg-primary text-white border-primary shadow-subtle'
                  : 'bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark text-muted-light hover:text-ink-light'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-xs text-muted-light">Loading verified courses...</span>
        </div>
      ) : courses.length === 0 ? (
        <Card className="text-center py-16 space-y-4">
          <BookOpen className="w-10 h-10 text-muted-light mx-auto" />
          <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark">
            No curricula matched your query
          </h3>
          <p className="text-xs text-muted-light max-w-md mx-auto leading-relaxed">
            Try adjusting your search criteria or resetting filters to browse all educational tracks.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLocalSearch('');
              setSearchParams(new URLSearchParams());
            }}
          >
            Clear All Filters
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-8">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateFilter('page', (page - 1).toString())}
              >
                Previous
              </Button>
              <span className="text-xs text-muted-light px-3">
                Page {page} of {totalPages} ({totalCourses} total)
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => updateFilter('page', (page + 1).toString())}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

