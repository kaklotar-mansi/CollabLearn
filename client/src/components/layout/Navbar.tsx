import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Logo } from '../ui/Logo.js';
import { Button } from '../ui/Button.js';
import { Badge } from '../ui/Badge.js';
import {
  Search,
  Sun,
  Moon,
  Flame,
  Zap,
  Bell,
  User as UserIcon,
  LogOut,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
  Video,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, theme, toggleTheme } = useAuthStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-sm border-b border-border-light dark:border-border-dark transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand & Main Navigation */}
        <div className="flex items-center gap-8">
          <Logo size="md" />

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/courses"
              className="text-ink-light/80 dark:text-ink-dark/80 hover:text-primary dark:hover:text-primary-dark transition-colors"
            >
              Explore Courses
            </Link>
            <Link
              to="/leaderboard"
              className="text-ink-light/80 dark:text-ink-dark/80 hover:text-primary dark:hover:text-primary-dark transition-colors"
            >
              Leaderboard
            </Link>

            {isAuthenticated && user?.role === 'student' && (
              <Link
                to="/my-learning"
                className="text-ink-light/80 dark:text-ink-dark/80 hover:text-primary dark:hover:text-primary-dark transition-colors"
              >
                My Learning
              </Link>
            )}

            {isAuthenticated && user?.role === 'teacher' && (
              <Link
                to="/teacher/dashboard"
                className="text-ink-light/80 dark:text-ink-dark/80 hover:text-primary dark:hover:text-primary-dark transition-colors flex items-center gap-1"
              >
                <LayoutDashboard className="w-4 h-4 text-primary" />
                Teacher Studio
              </Link>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className="text-ink-light/80 dark:text-ink-dark/80 hover:text-primary dark:hover:text-primary-dark transition-colors flex items-center gap-1"
              >
                <ShieldCheck className="w-4 h-4 text-accent" />
                Admin Center
              </Link>
            )}
          </nav>
        </div>

        {/* Center: Global Course Search */}
        <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center flex-1 max-w-xs relative">
          <Search className="w-4 h-4 absolute left-3 text-muted-light dark:text-muted-dark pointer-events-none" />
          <input
            type="text"
            placeholder="Search courses, skills, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 text-xs bg-canvas-light dark:bg-canvas-dark border border-border-light dark:border-border-dark rounded-md text-ink-light dark:text-ink-dark placeholder:text-muted-light/70 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </form>

        {/* Right: Gamification Badges, Theme Toggle, Auth CTA / User Menu */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2 text-muted-light dark:text-muted-dark hover:text-ink-light dark:hover:text-ink-dark hover:bg-canvas-light dark:hover:bg-canvas-dark rounded-md transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAuthenticated && user ? (
            <>
              {/* Gamification Pills (XP + Streak) */}
              <div className="hidden sm:flex items-center gap-2">
                <Badge variant="accent" size="sm">
                  <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-accent-dark fill-amber-500/20" />
                  <span>{user.streakCount}d streak</span>
                </Badge>
                <Badge variant="primary" size="sm">
                  <Zap className="w-3.5 h-3.5 text-primary dark:text-primary-dark fill-primary/20" />
                  <span>{user.xp} XP</span>
                </Badge>
              </div>

              {/* User Dropdown Menu */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1 pl-2 rounded-md hover:bg-canvas-light dark:hover:bg-canvas-dark border border-border-light dark:border-border-dark transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 dark:bg-primary-dark/20 flex items-center justify-center text-primary dark:text-primary-dark font-semibold text-xs overflow-hidden">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-xs font-medium max-w-[100px] truncate hidden sm:inline text-ink-light dark:text-ink-dark">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-light dark:text-muted-dark" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg shadow-elevated py-1.5 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-border-light dark:border-border-dark">
                      <p className="font-semibold text-ink-light dark:text-ink-dark truncate">{user.name}</p>
                      <p className="text-muted-light dark:text-muted-dark truncate">{user.email}</p>
                      <div className="mt-1.5">
                        <Badge
                          variant={user.role === 'admin' ? 'danger' : user.role === 'teacher' ? 'accent' : 'primary'}
                          size="sm"
                        >
                          {user.role.toUpperCase()}
                        </Badge>
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-ink-light dark:text-ink-dark hover:bg-canvas-light dark:hover:bg-canvas-dark"
                      >
                        <UserIcon className="w-4 h-4 text-muted-light" />
                        Profile & Settings
                      </Link>

                      {user.role === 'student' && (
                        <Link
                          to="/my-learning"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-ink-light dark:text-ink-dark hover:bg-canvas-light dark:hover:bg-canvas-dark"
                        >
                          <BookOpen className="w-4 h-4 text-muted-light" />
                          My Enrolled Courses
                        </Link>
                      )}

                      {user.role === 'teacher' && (
                        <Link
                          to="/teacher/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-ink-light dark:text-ink-dark hover:bg-canvas-light dark:hover:bg-canvas-dark"
                        >
                          <LayoutDashboard className="w-4 h-4 text-muted-light" />
                          Teacher Studio
                        </Link>
                      )}

                      {user.role === 'admin' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-ink-light dark:text-ink-dark hover:bg-canvas-light dark:hover:bg-canvas-dark"
                        >
                          <ShieldCheck className="w-4 h-4 text-muted-light" />
                          Admin Console
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-border-light dark:border-border-dark pt-1">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-3 py-2 text-danger hover:bg-danger-surface dark:hover:bg-danger/10 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md text-ink-light dark:text-ink-dark hover:bg-canvas-light dark:hover:bg-canvas-dark transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
          <form onSubmit={handleSearchSubmit} className="mb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-light absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search courses, skills, instructors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-border-light dark:border-border-dark bg-canvas-light dark:bg-canvas-dark text-ink-light dark:text-ink-dark focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </form>

          <Link
            to="/courses"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
          >
            Explore Courses
          </Link>
          <Link
            to="/leaderboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
          >
            Leaderboard
          </Link>

          {isAuthenticated && (
            <>
              <Link
                to="/ai-doubt"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
              >
                AI Doubt & Vision Studio
              </Link>

              {user?.role === 'student' && (
                <Link
                  to="/my-learning"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
                >
                  My Enrolled Courses
                </Link>
              )}

              {user?.role === 'teacher' && (
                <Link
                  to="/teacher/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
                >
                  Teacher Studio
                </Link>
              )}

              {user?.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
                >
                  Admin Center
                </Link>
              )}

              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium py-1.5 text-ink-light dark:text-ink-dark hover:text-primary transition-colors"
              >
                My Profile
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

