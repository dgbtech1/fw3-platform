import { TrendingUp, Users, Vote, Coins, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useStore } from '../store';
import { t } from '../i18n';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const tokenHistory = [
  { week: 'W12', rep: 180, web: 820 },
  { week: 'W13', rep: 210, web: 940 },
  { week: 'W14', rep: 195, web: 880 },
  { week: 'W15', rep: 260, web: 1120 },
  { week: 'W16', rep: 290, web: 1280 },
  { week: 'W17', rep: 320, web: 1420 },
  { week: 'W18', rep: 342, web: 1580 },
];

const treasuryData = [
  { name: 'W14', rewards: 42000, marketing: 12000, council: 6000 },
  { name: 'W15', rewards: 45000, marketing: 12800, council: 6400 },
  { name: 'W16', rewards: 48000, marketing: 13700, council: 6850 },
  { name: 'W17', rewards: 51000, marketing: 14500, council: 7250 },
  { name: 'W18', rewards: 54000, marketing: 15400, council: 7700 },
];

const recentActivity = [
  { user: 'alice', action: 'submitted contribution', time: '2h ago', type: 'contrib' },
  { user: 'bob', action: 'ranked peers in consensus', time: '3h ago', type: 'rank' },
  { user: 'carol', action: 'received 13 REP', time: '5h ago', type: 'reward' },
  { user: 'dave', action: 'joined the community', time: '1d ago', type: 'join' },
  { user: 'eve', action: 'voted in council election', time: '2d ago', type: 'vote' },
];

export default function Dashboard() {
  const { lang, currentUser, meeting, members } = useStore();

  const stats = [
    {
      label: t('dashboard.rep', lang),
      value: currentUser.rep.toLocaleString(),
      change: '+12.4%',
      up: true,
      icon: TrendingUp,
      color: 'var(--rep-color)',
    },
    {
      label: t('dashboard.web', lang),
      value: currentUser.web.toLocaleString(),
      change: '+8.2%',
      up: true,
      icon: Coins,
      color: 'var(--web-color)',
    },
    {
      label: t('dashboard.nextMeeting', lang),
      value: meeting ? `W${meeting.week}` : '—',
      change: meeting ? `Phase ${meeting.phase}` : '',
      up: true,
      icon: Vote,
      color: 'var(--accent)',
    },
    {
      label: t('dashboard.activeMembers', lang),
      value: members.filter(m => m.type !== 'visitor').length.toString(),
      change: '+2 this month',
      up: true,
      icon: Users,
      color: 'var(--success)',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold tracking-tight">
          {t('dashboard.welcome', lang)}, {currentUser.username}
        </h1>
        <p className="text-[var(--muted)] mt-1">
          {t('hero.subtitle', lang)}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="glass rounded-2xl p-5 glass-hover transition-all duration-200 animate-fade-in-up"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${stat.color}15` }}
              >
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-medium ${stat.up ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <p className="font-mono text-2xl font-bold tracking-tight">{stat.value}</p>
            <p className="text-xs text-[var(--muted)] mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Token balance chart */}
        <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="font-semibold text-sm mb-4">{t('dashboard.rep', lang)} & {t('dashboard.web', lang)}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={tokenHistory}>
              <defs>
                <linearGradient id="repGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--rep-color)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--rep-color)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="webGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--web-color)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--web-color)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="var(--muted)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--muted)" />
              <Tooltip
                contentStyle={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="rep" stroke="var(--rep-color)" fill="url(#repGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="web" stroke="var(--web-color)" fill="url(#webGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Treasury distribution chart */}
        <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <h3 className="font-semibold text-sm mb-4">{t('dashboard.tokenFlow', lang)}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={treasuryData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--muted)" />
              <YAxis tick={{ fontSize: 11 }} stroke="var(--muted)" />
              <Tooltip
                contentStyle={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="rewards" fill="var(--rep-color)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="marketing" fill="var(--web-color)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="council" fill="var(--muted)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent activity */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <h3 className="font-semibold text-sm mb-4">{t('dashboard.recentActivity', lang)}</h3>
        <div className="space-y-3">
          {recentActivity.map((a, i) => (
            <div key={i} className="flex items-center gap-3 py-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                style={{ background: `hsl(${i * 60 + 200}, 60%, 45%)` }}
              >
                {a.user[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">{a.user}</span>{' '}
                  <span className="text-[var(--muted)]">{a.action}</span>
                </p>
              </div>
              <span className="text-xs text-[var(--muted)] shrink-0">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
