import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api.js';
import { Card } from '../../components/ui/Card.js';
import { Badge } from '../../components/ui/Badge.js';
import { Trophy, Flame, Zap, Award, Medal, Crown, Loader2 } from 'lucide-react';

interface LeaderboardUser {
  _id: string;
  name: string;
  avatarUrl?: string;
  xp: number;
  streakCount: number;
  role: string;
  badgesCount: number;
}

interface PlatformBadge {
  _id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  xpReward: number;
}

export const LeaderboardPage: React.FC = () => {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [badges, setBadges] = useState<PlatformBadge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ topUsers: LeaderboardUser[] }>('/gamification/leaderboard'),
      api.get<{ badges: PlatformBadge[] }>('/gamification/badges'),
    ])
      .then(([lbRes, badgeRes]) => {
        setUsers(lbRes.topUsers || []);
        setBadges(badgeRes.badges || []);
      })
      .catch(() => {
        setUsers([]);
        setBadges([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="text-xs text-muted-light">Calculating global rankings and XP milestones...</span>
      </div>
    );
  }

  const top3 = users.slice(0, 3);
  const restUsers = users.slice(3);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Editorial Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <Badge variant="accent" size="sm" className="gap-1 mx-auto">
          <Trophy className="w-3.5 h-3.5" />
          <span>Global Academic Rankings</span>
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink-light dark:text-ink-dark">
          CollabLearn Hall of Mastery
        </h1>
        <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
          Students accumulate XP through lesson completions, verified quiz mastery, cohort peer discussions, and daily attendance streaks.
        </p>
      </div>

      {/* Top 3 Podium (Clean Asymmetric Composition) */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-4">
          {/* Rank 2 (Silver) */}
          {top3[1] && (
            <Card className="text-center p-6 space-y-3 order-2 md:order-1 border-t-4 border-t-slate-400">
              <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto flex items-center justify-center text-slate-700 dark:text-slate-200 font-serif font-bold text-lg relative overflow-hidden border">
                {top3[1].avatarUrl ? (
                  <img src={top3[1].avatarUrl} alt={top3[1].name} className="w-full h-full object-cover" />
                ) : (
                  top3[1].name.charAt(0)
                )}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-400 text-white text-[11px] font-bold flex items-center justify-center">
                  2
                </div>
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark truncate">
                  {top3[1].name}
                </h3>
                <span className="text-[11px] text-muted-light">{top3[1].role.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-xs pt-1">
                <span className="font-bold text-primary">{top3[1].xp} XP</span>
                <span className="text-amber-600 flex items-center gap-0.5">
                  <Flame className="w-3.5 h-3.5 fill-amber-500/20" /> {top3[1].streakCount}d
                </span>
              </div>
            </Card>
          )}

          {/* Rank 1 (Gold / Elevated Center) */}
          {top3[0] && (
            <Card className="text-center p-8 space-y-4 order-1 md:order-2 border-t-4 border-t-amber-500 shadow-elevated scale-105 z-10 bg-surface-light dark:bg-surface-dark">
              <Crown className="w-8 h-8 text-amber-500 mx-auto animate-bounce" />
              <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-950/40 mx-auto flex items-center justify-center text-amber-800 dark:text-accent-dark font-serif font-bold text-2xl relative overflow-hidden border-2 border-amber-500">
                {top3[0].avatarUrl ? (
                  <img src={top3[0].avatarUrl} alt={top3[0].name} className="w-full h-full object-cover" />
                ) : (
                  top3[0].name.charAt(0)
                )}
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center">
                  1
                </div>
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-ink-light dark:text-ink-dark truncate">
                  {top3[0].name}
                </h3>
                <Badge variant="accent" size="sm">
                  Grand Scholar
                </Badge>
              </div>
              <div className="flex items-center justify-center gap-4 text-sm font-semibold pt-1">
                <span className="text-primary font-bold">{top3[0].xp} XP</span>
                <span className="text-amber-600 flex items-center gap-1">
                  <Flame className="w-4 h-4 fill-amber-500/20" /> {top3[0].streakCount}d streak
                </span>
              </div>
            </Card>
          )}

          {/* Rank 3 (Bronze) */}
          {top3[2] && (
            <Card className="text-center p-6 space-y-3 order-3 border-t-4 border-t-amber-700">
              <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-950/20 mx-auto flex items-center justify-center text-amber-900 font-serif font-bold text-lg relative overflow-hidden border">
                {top3[2].avatarUrl ? (
                  <img src={top3[2].avatarUrl} alt={top3[2].name} className="w-full h-full object-cover" />
                ) : (
                  top3[2].name.charAt(0)
                )}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-700 text-white text-[11px] font-bold flex items-center justify-center">
                  3
                </div>
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark truncate">
                  {top3[2].name}
                </h3>
                <span className="text-[11px] text-muted-light">{top3[2].role.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-xs pt-1">
                <span className="font-bold text-primary">{top3[2].xp} XP</span>
                <span className="text-amber-600 flex items-center gap-0.5">
                  <Flame className="w-3.5 h-3.5 fill-amber-500/20" /> {top3[2].streakCount}d
                </span>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Ranks 4+ Table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-muted-light">
            Rankings #4 through #{users.length}
          </span>
          <span className="text-muted-light font-mono">Updated real-time</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-canvas-light/60 dark:bg-canvas-dark/60 text-muted-light uppercase font-semibold tracking-wider border-b border-border-light dark:border-border-dark">
              <tr>
                <th className="py-3 px-4 w-16">Rank</th>
                <th className="py-3 px-4">Scholar</th>
                <th className="py-3 px-4">Streak</th>
                <th className="py-3 px-4">Badges</th>
                <th className="py-3 px-4 text-right">Mastery XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {restUsers.map((u, idx) => (
                <tr
                  key={u._id}
                  className="hover:bg-canvas-light/40 dark:hover:bg-canvas-dark/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-semibold text-muted-light">
                    #{idx + 4}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-border-light flex items-center justify-center font-bold text-xs overflow-hidden">
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt={u.name} className="w-full h-full object-cover" />
                        ) : (
                          u.name.charAt(0)
                        )}
                      </div>
                      <span className="font-medium text-ink-light dark:text-ink-dark">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                      <Flame className="w-3.5 h-3.5 fill-amber-500/20" /> {u.streakCount}d
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="outline" size="sm">
                      {u.badgesCount} Unlocked
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-primary dark:text-primary-dark">
                    {u.xp} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Platform Milestone Badges Catalog */}
      <div className="space-y-4 pt-6 border-t border-border-light dark:border-border-dark">
        <div>
          <h2 className="text-xl font-serif font-bold text-ink-light dark:text-ink-dark">
            Milestone Achievement Badges
          </h2>
          <p className="text-xs text-muted-light mt-0.5">
            Collect verified credentials as you advance through lectures and tests
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {badges.map((b) => (
            <Card key={b._id} className="text-center p-4 space-y-2">
              <div className="w-10 h-10 rounded-full bg-accent-surface dark:bg-accent-darkSurface mx-auto flex items-center justify-center text-amber-700 dark:text-accent-dark border border-accent/20">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-xs text-ink-light dark:text-ink-dark">
                {b.name}
              </h4>
              <p className="text-[11px] text-muted-light leading-relaxed line-clamp-2">
                {b.description}
              </p>
              <span className="inline-block text-[10px] font-mono font-semibold text-primary">
                +{b.xpReward} XP
              </span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
