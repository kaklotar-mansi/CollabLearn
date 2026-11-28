import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../ui/Card.js';
import { Badge } from '../ui/Badge.js';
import { Star, Clock, Users, ArrowUpRight } from 'lucide-react';

export interface CourseCardData {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  price: number;
  ratingAverage: number;
  ratingCount: number;
  enrollmentCount: number;
  totalDurationSeconds?: number;
  thumbnailUrl?: string;
  instructorId: {
    _id?: string;
    name: string;
    avatarUrl?: string;
    headline?: string;
  };
}

interface CourseCardProps {
  course: CourseCardData;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'Self-paced';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins} mins`;
  };

  // Generate deterministic subtle SVG palette based on category
  const getCategoryTheme = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'web development':
        return { bg: 'bg-[#1F4D3A]/5', border: 'border-[#1F4D3A]/20', accent: 'text-[#1F4D3A]' };
      case 'data science':
      case 'data & analytics':
        return { bg: 'bg-[#2A4365]/5', border: 'border-[#2A4365]/20', accent: 'text-[#2A4365]' };
      case 'computer science':
        return { bg: 'bg-[#4A5568]/5', border: 'border-[#4A5568]/20', accent: 'text-[#4A5568]' };
      default:
        return { bg: 'bg-[#E8A33D]/10', border: 'border-[#E8A33D]/20', accent: 'text-[#B7791F]' };
    }
  };

  const theme = getCategoryTheme(course.category);

  return (
    <Link to={`/courses/${course.slug || course._id}`} className="group block h-full">
      <Card hoverable className="h-full flex flex-col justify-between p-0 overflow-hidden">
        <div>
          {/* Card Visual Header (Clean Geometric Composition or Real Thumbnail) */}
          <div className={`h-40 w-full relative ${theme.bg} border-b border-border-light dark:border-border-dark flex items-center justify-center overflow-hidden`}>
            {course.thumbnailUrl ? (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full p-4 flex flex-col justify-between relative">
                {/* SVG Geometric Grid pattern */}
                <svg className="absolute inset-0 w-full h-full opacity-10" width="100%" height="100%">
                  <pattern id={`pattern-${course._id}`} width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1" fill="currentColor" />
                  </pattern>
                  <rect width="100%" height="100%" fill={`url(#pattern-${course._id})`} />
                </svg>

                <div className="flex justify-between items-start z-10">
                  <Badge variant="primary" size="sm">
                    {course.category}
                  </Badge>
                  <span className="text-[11px] uppercase font-mono font-bold tracking-wider text-muted-light dark:text-muted-dark">
                    {course.level}
                  </span>
                </div>

                <div className="z-10">
                  <span className="text-xs font-serif italic text-muted-light dark:text-muted-dark">
                    Curriculum Track
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="p-5 space-y-3">
            <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark group-hover:text-primary dark:group-hover:text-primary-dark transition-colors line-clamp-2">
              {course.title}
            </h3>

            <p className="text-xs text-muted-light dark:text-muted-dark line-clamp-2 leading-relaxed">
              {course.description}
            </p>

            {/* Instructor Row */}
            <div className="flex items-center gap-2 pt-1">
              <div className="w-6 h-6 rounded-full bg-border-light dark:bg-border-dark flex items-center justify-center text-[10px] font-semibold text-ink-light dark:text-ink-dark overflow-hidden shrink-0">
                {course.instructorId?.avatarUrl ? (
                  <img src={course.instructorId.avatarUrl} alt={course.instructorId.name} className="w-full h-full object-cover" />
                ) : (
                  course.instructorId?.name?.charAt(0) || 'I'
                )}
              </div>
              <span className="text-xs text-muted-light dark:text-muted-dark truncate">
                {course.instructorId?.name || 'Academic Faculty'}
              </span>
            </div>
          </div>
        </div>

        {/* Card Footer */}
        <div className="px-5 py-3 border-t border-border-light dark:border-border-dark bg-canvas-light/50 dark:bg-canvas-dark/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 text-muted-light dark:text-muted-dark">
            <div className="flex items-center gap-1 font-semibold text-ink-light dark:text-ink-dark">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{course.ratingAverage > 0 ? course.ratingAverage.toFixed(1) : '5.0'}</span>
              <span className="text-[10px] text-muted-light">({course.ratingCount || 12})</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDuration(course.totalDurationSeconds)}</span>
            </div>
          </div>

          <div className="font-semibold text-sm">
            {course.price === 0 ? (
              <span className="text-primary dark:text-primary-dark">Free</span>
            ) : (
              <span className="text-ink-light dark:text-ink-dark">₹{course.price}</span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
};

