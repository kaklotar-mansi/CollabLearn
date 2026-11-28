import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Users, BookOpen, Award, AlertCircle, Download, Check, X, Shield, RefreshCw } from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  pendingTeachers: number;
  totalTestRevenueINR: number;
  userRoleCounts: { _id: string; count: number }[];
}

interface PendingTeacher {
  _id: string;
  name: string;
  email: string;
  headline?: string;
  bio?: string;
  createdAt: string;
}

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  status: 'active' | 'pending' | 'suspended';
  xp: number;
  streakCount: number;
  createdAt: string;
}

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingTeachers, setPendingTeachers] = useState<PendingTeacher[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'teachers' | 'users'>('overview');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, pendingRes, usersRes] = await Promise.all([
        api.get<AdminStats>('/analytics/admin'),
        api.get<PendingTeacher[]>('/admin/teachers/pending'),
        api.get<{ users: UserRow[] }>('/admin/users?limit=50'),
      ]);

      if (analyticsRes) {
        setStats(analyticsRes);
      }
      if (pendingRes) {
        setPendingTeachers(pendingRes);
      }
      if (usersRes?.users) {
        setUsers(usersRes.users);
      }
    } catch (err: any) {
      console.error('Failed to load admin telemetry', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.error || 'Failed to load administrator records.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleTeacherApproval = async (teacherId: string, status: 'active' | 'suspended') => {
    try {
      setActionLoading(teacherId);
      await api.patch(`/admin/teachers/${teacherId}/status`, { status });
      setFeedback({
        type: 'success',
        message: `Teacher ${status === 'active' ? 'approved' : 'rejected'} successfully.`,
      });
      setPendingTeachers((prev) => prev.filter((t) => t._id !== teacherId));
      fetchAdminData();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.error || 'Failed to update teacher status.',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadCSV = (type: 'users' | 'courses' | 'enrollments') => {
    window.open(`/api/v1/analytics/export/csv?type=${type}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border-light dark:border-border-dark">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold tracking-wider uppercase text-primary">System Administration</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-ink-light dark:text-ink-dark mt-1">
            Platform Operations & Moderation
          </h1>
          <p className="text-sm text-muted-light dark:text-muted-dark mt-0.5">
            Monitor real-time enrollment telemetry, faculty approvals, and institutional records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchAdminData} isLoading={loading}>
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Refresh Telemetry
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-4 p-3.5 rounded-md text-xs font-medium flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-primary/10 text-primary border border-primary/20'
              : 'bg-danger/10 text-danger border border-danger/20'
          }`}
        >
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} className="ml-4 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-light dark:text-muted-dark font-medium">Total Accounts</p>
            <p className="text-xl font-bold text-ink-light dark:text-ink-dark">{stats?.totalUsers ?? '—'}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-md bg-accent/15 flex items-center justify-center text-accent">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-light dark:text-muted-dark font-medium">Total Courses</p>
            <p className="text-xl font-bold text-ink-light dark:text-ink-dark">{stats?.totalCourses ?? '—'}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-light dark:text-muted-dark font-medium">Enrollments</p>
            <p className="text-xl font-bold text-ink-light dark:text-ink-dark">{stats?.totalEnrollments ?? '—'}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-md bg-accent/15 flex items-center justify-center text-accent">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-light dark:text-muted-dark font-medium">Pending Faculty</p>
            <p className="text-xl font-bold text-ink-light dark:text-ink-dark">{stats?.pendingTeachers ?? '0'}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
            <span className="text-base font-bold">₹</span>
          </div>
          <div>
            <p className="text-xs text-muted-light dark:text-muted-dark font-medium">Test Revenue</p>
            <p className="text-xl font-bold text-ink-light dark:text-ink-dark">
              ₹{stats?.totalTestRevenueINR?.toLocaleString() ?? '0'}
            </p>
          </div>
        </Card>
      </div>

      {/* Tabs & CSV Exports */}
      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-light dark:border-border-dark pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'overview'
                ? 'bg-primary text-white'
                : 'text-muted-light dark:text-muted-dark hover:bg-canvas-light dark:hover:bg-canvas-dark'
            }`}
          >
            Overview & Telemetry
          </button>
          <button
            onClick={() => setActiveTab('teachers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
              activeTab === 'teachers'
                ? 'bg-primary text-white'
                : 'text-muted-light dark:text-muted-dark hover:bg-canvas-light dark:hover:bg-canvas-dark'
            }`}
          >
            Pending Faculty
            {pendingTeachers.length > 0 && (
              <span className="bg-accent text-surface-light px-1.5 py-0.2 rounded-full text-[10px] font-bold">
                {pendingTeachers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'users'
                ? 'bg-primary text-white'
                : 'text-muted-light dark:text-muted-dark hover:bg-canvas-light dark:hover:bg-canvas-dark'
            }`}
          >
            All Accounts ({users.length})
          </button>
        </div>

        {/* CSV Export Quick Buttons */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-light dark:text-muted-dark font-medium">Export CSV:</span>
          <button
            onClick={() => handleDownloadCSV('users')}
            className="text-xs text-primary dark:text-primary-light hover:underline flex items-center gap-1 font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Users
          </button>
          <span className="text-border-light dark:text-border-dark">•</span>
          <button
            onClick={() => handleDownloadCSV('courses')}
            className="text-xs text-primary dark:text-primary-light hover:underline flex items-center gap-1 font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Courses
          </button>
          <span className="text-border-light dark:text-border-dark">•</span>
          <button
            onClick={() => handleDownloadCSV('enrollments')}
            className="text-xs text-primary dark:text-primary-light hover:underline flex items-center gap-1 font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Enrollments
          </button>
        </div>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark mb-4">
              Role Distribution
            </h3>
            <div className="space-y-3">
              {stats?.userRoleCounts?.map((role) => (
                <div key={role._id} className="flex items-center justify-between p-3 rounded-md bg-canvas-light dark:bg-canvas-dark">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-light dark:text-ink-dark">
                    {role._id}
                  </span>
                  <Badge variant="outline" className="font-mono text-xs">
                    {role.count} accounts
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark mb-4">
              Operational Actions
            </h3>
            <p className="text-xs text-muted-light dark:text-muted-dark mb-4 leading-relaxed">
              Export comprehensive institutional datasets in standard CSV format for university audit, grading records, and attendance compliance.
            </p>
            <div className="flex flex-col gap-2.5">
              <Button variant="outline" size="sm" onClick={() => handleDownloadCSV('users')} className="justify-start">
                <Download className="w-4 h-4 mr-2 text-primary" /> Download Complete User Directory (CSV)
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDownloadCSV('courses')} className="justify-start">
                <Download className="w-4 h-4 mr-2 text-primary" /> Download Curriculum & Performance Catalog (CSV)
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDownloadCSV('enrollments')} className="justify-start">
                <Download className="w-4 h-4 mr-2 text-primary" /> Download Student Enrollment & Completion Logs (CSV)
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Pending Teachers */}
      {activeTab === 'teachers' && (
        <div className="mt-6">
          {pendingTeachers.length === 0 ? (
            <Card className="p-12 text-center">
              <Check className="w-8 h-8 text-primary mx-auto mb-2" />
              <h3 className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark">
                No Pending Faculty Applications
              </h3>
              <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
                All teacher registrations have been reviewed and approved.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingTeachers.map((teacher) => (
                <Card key={teacher._id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-base font-bold text-ink-light dark:text-ink-dark">
                        {teacher.name}
                      </span>
                      <Badge variant="accent">Awaiting Verification</Badge>
                    </div>
                    <p className="text-xs text-muted-light dark:text-muted-dark font-mono">{teacher.email}</p>
                    {teacher.headline && (
                      <p className="text-xs text-ink-light dark:text-ink-dark mt-1 font-medium">{teacher.headline}</p>
                    )}
                    {teacher.bio && (
                      <p className="text-xs text-muted-light dark:text-muted-dark line-clamp-2 mt-0.5">{teacher.bio}</p>
                    )}
                    <p className="text-[11px] text-muted-light dark:text-muted-dark pt-1">
                      Applied on {new Date(teacher.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={actionLoading === teacher._id}
                      onClick={() => handleTeacherApproval(teacher._id, 'active')}
                    >
                      <Check className="w-4 h-4 mr-1.5" /> Approve Faculty
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={actionLoading === teacher._id}
                      onClick={() => handleTeacherApproval(teacher._id, 'suspended')}
                    >
                      <X className="w-4 h-4 mr-1.5 text-danger" /> Reject
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: All Accounts */}
      {activeTab === 'users' && (
        <div className="mt-6 overflow-x-auto">
          <Card className="p-0 overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-light dark:border-border-dark bg-canvas-light/60 dark:bg-canvas-dark/60 font-semibold text-muted-light dark:text-muted-dark">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">XP</th>
                  <th className="py-3 px-4">Streak</th>
                  <th className="py-3 px-4">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-canvas-light/40 dark:hover:bg-canvas-dark/40">
                    <td className="py-3 px-4">
                      <div className="font-medium text-ink-light dark:text-ink-dark">{u.name}</div>
                      <div className="text-[11px] font-mono text-muted-light dark:text-muted-dark">{u.email}</div>
                    </td>
                    <td className="py-3 px-4 uppercase font-semibold text-[10px] tracking-wider text-muted-light dark:text-muted-dark">
                      {u.role}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={u.status === 'active' ? 'success' : u.status === 'pending' ? 'accent' : 'outline'}
                      >
                        {u.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium">{u.xp || 0}</td>
                    <td className="py-3 px-4 font-mono">{u.streakCount || 0}d</td>
                    <td className="py-3 px-4 text-muted-light dark:text-muted-dark">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
};
export default AdminDashboardPage;
