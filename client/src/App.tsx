import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/useAuthStore.js';
import { Navbar } from './components/layout/Navbar.js';
import { Footer } from './components/layout/Footer.js';
import { ProtectedRoute } from './components/auth/ProtectedRoute.js';
import { ErrorBoundary } from './components/common/ErrorBoundary.js';
import { ToastContainer } from './components/common/ToastContainer.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

// Auth Pages
import { LandingPage } from './pages/LandingPage.js';
import { LoginPage } from './pages/auth/LoginPage.js';
import { RegisterPage } from './pages/auth/RegisterPage.js';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage.js';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.js';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage.js';
import { ProfilePage } from './pages/profile/ProfilePage.js';

// Course Pages
import { CourseCatalogPage } from './pages/course/CourseCatalogPage.js';
import { CourseDetailsPage } from './pages/course/CourseDetailsPage.js';
import { MyLearningPage } from './pages/course/MyLearningPage.js';
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage.js';
import { LearningPlayerPage } from './pages/learning/LearningPlayerPage.js';
import { QuizPlayerPage } from './pages/quiz/QuizPlayerPage.js';
import { AIDoubtSolverPage } from './pages/ai/AIDoubtSolverPage.js';
import { LiveClassRoomPage } from './pages/live/LiveClassRoomPage.js';
import { LeaderboardPage } from './pages/gamification/LeaderboardPage.js';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.js';
import { VerifyCertificatePage } from './pages/certificate/VerifyCertificatePage.js';
import { CheckoutPage } from './pages/payment/CheckoutPage.js';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export const App: React.FC = () => {
  const { fetchMe, theme } = useAuthStore();

  useEffect(() => {
    // Hydrate theme from store
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Hydrate logged in user profile from cookie session
    fetchMe();
  }, [fetchMe, theme]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <div className="flex flex-col min-h-screen bg-canvas-light text-ink-light dark:bg-canvas-dark dark:text-ink-dark transition-colors duration-150">
            <Navbar />
            <main className="flex-1">
              <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Course Catalog & Details */}
              <Route path="/courses" element={<CourseCatalogPage />} />
              <Route path="/courses/:idOrSlug" element={<CourseDetailsPage />} />
              <Route
                path="/checkout/:courseId"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />

              {/* Public Certificate Verification */}
              <Route path="/verify" element={<VerifyCertificatePage />} />
              <Route path="/verify/:code" element={<VerifyCertificatePage />} />

              {/* Learning Player (Protected for Enrolled Students) */}
              <Route
                path="/learn/:courseId"
                element={
                  <ProtectedRoute>
                    <LearningPlayerPage />
                  </ProtectedRoute>
                }
              />

              {/* Quiz Evaluator */}
              <Route
                path="/quiz/:quizId"
                element={
                  <ProtectedRoute>
                    <QuizPlayerPage />
                  </ProtectedRoute>
                }
              />

              {/* AI Academic Suite */}
              <Route
                path="/ai-doubt"
                element={
                  <ProtectedRoute>
                    <AIDoubtSolverPage />
                  </ProtectedRoute>
                }
              />

              {/* Live WebRTC Classroom */}
              <Route
                path="/live/:roomId"
                element={
                  <ProtectedRoute>
                    <LiveClassRoomPage />
                  </ProtectedRoute>
                }
              />

              {/* Student Enrolled Courses */}
              <Route
                path="/my-learning"
                element={
                  <ProtectedRoute allowedRoles={['student', 'admin']}>
                    <MyLearningPage />
                  </ProtectedRoute>
                }
              />

              {/* Teacher Studio */}
              <Route
                path="/teacher/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                    <TeacherDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Leaderboard & Gamification */}
              <Route path="/leaderboard" element={<LeaderboardPage />} />

              {/* Admin Dashboard */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected User Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </Router>
    </QueryClientProvider>
  </ErrorBoundary>
);
};
export default App;

