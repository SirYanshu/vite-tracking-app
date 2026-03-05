import { useState, useEffect } from 'react';

const DAY_MAX = 100;

const DEFAULT_ACTIVITIES = [
  { id: 'study', name: 'Study', emoji: '📚', color: '#6C63FF', points: 30 },
  { id: 'gym', name: 'Gym', emoji: '🏋️', color: '#FF6B6B', points: 25 },
  { id: 'running', name: 'Running', emoji: '🏃', color: '#FF9F43', points: 20 },
  { id: 'tennis', name: 'Tennis', emoji: '🎾', color: '#1DD1A1', points: 20 },
  { id: 'reading', name: 'Reading', emoji: '📖', color: '#54A0FF', points: 15 },
  {
    id: 'meditation',
    name: 'Meditation',
    emoji: '🧘',
    color: '#A29BFE',
    points: 10,
  },
  { id: 'coding', name: 'Coding', emoji: '💻', color: '#00D2D3', points: 25 },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const today = new Date();

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekDates(offset = 0) {
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay() + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function getLevelInfo(pts) {
  const levels = [
    {
      min: 0,
      max: 200,
      title: 'Beginner',
      color: '#95a5a6',
      next: 'Apprentice',
    },
    {
      min: 200,
      max: 500,
      title: 'Apprentice',
      color: '#3498db',
      next: 'Achiever',
    },
    {
      min: 500,
      max: 1000,
      title: 'Achiever',
      color: '#2ecc71',
      next: 'Champion',
    },
    {
      min: 1000,
      max: 2000,
      title: 'Champion',
      color: '#e67e22',
      next: 'Elite',
    },
    { min: 2000, max: 4000, title: 'Elite', color: '#9b59b6', next: 'Legend' },
    { min: 4000, max: Infinity, title: 'Legend', color: '#f1c40f', next: null },
  ];
  return levels.find((l) => pts >= l.min && pts < l.max) || levels[0];
}

const EMOJI_OPTIONS = [
  '📚',
  '🏋️',
  '🏃',
  '🎾',
  '📖',
  '🧘',
  '💻',
  '🎨',
  '🎵',
  '🍳',
  '🛁',
  '💊',
  '🐕',
  '🚴',
  '🏊',
  '⚽',
  '🎯',
  '✍️',
  '🌿',
  '😴',
  '⭐',
  '🔥',
  '💡',
  '🎮',
];
const COLOR_OPTIONS = [
  '#6C63FF',
  '#FF6B6B',
  '#FF9F43',
  '#1DD1A1',
  '#54A0FF',
  '#A29BFE',
  '#00D2D3',
  '#FFC312',
  '#ED4C67',
  '#F79F1F',
  '#0652DD',
  '#009432',
];

export default function App() {
  const [logs, setLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('xp_logs') || '{}');
    } catch {
      return {};
    }
  });
  const [activities, setActivities] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('xp_activities') || 'null') ||
        DEFAULT_ACTIVITIES
      );
    } catch {
      return DEFAULT_ACTIVITIES;
    }
  });
  const [view, setView] = useState('today');
  const [selectedDay, setSelectedDay] = useState(formatDate(today));
  const [weekOffset, setWeekOffset] = useState(0);
  const [statsRange, setStatsRange] = useState('week');
  const [heatmapFilter, setHeatmapFilter] = useState([]); // [] = all
  const [heatmapYear, setHeatmapYear] = useState(null); // null = current year
  const [showActModal, setShowActModal] = useState(false);
  const [editActivity, setEditActivity] = useState(null);
  const [actForm, setActForm] = useState({
    name: '',
    emoji: '⭐',
    color: '#FFC312',
    points: 15,
  });
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    localStorage.setItem('xp_logs', JSON.stringify(logs));
  }, [logs]);
  useEffect(() => {
    localStorage.setItem('xp_activities', JSON.stringify(activities));
  }, [activities]);

  const weekDates = getWeekDates(weekOffset);

  function getRawPoints(ds) {
    return (logs[ds] || []).reduce((s, e) => s + e.points, 0);
  }
  function getPoints(ds) {
    return Math.min(getRawPoints(ds), DAY_MAX);
  }
  function getTotalPoints() {
    return Object.keys(logs).reduce((t, d) => t + getPoints(d), 0);
  }

  function logActivity(act) {
    const existing = (logs[selectedDay] || []).find(
      (e) => e.activityId === act.id
    );
    if (existing) {
      setLogs((prev) => ({
        ...prev,
        [selectedDay]: prev[selectedDay].filter((e) => e.activityId !== act.id),
      }));
    } else {
      const entry = {
        id: Date.now().toString(),
        activityId: act.id,
        name: act.name,
        emoji: act.emoji,
        color: act.color,
        points: act.points,
        time: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setLogs((prev) => ({
        ...prev,
        [selectedDay]: [...(prev[selectedDay] || []), entry],
      }));
    }
  }

  function isDone(actId) {
    return !!(logs[selectedDay] || []).find((e) => e.activityId === actId);
  }

  function saveActivity() {
    if (!actForm.name.trim()) return;
    if (editActivity) {
      setActivities((prev) =>
        prev.map((a) => (a.id === editActivity.id ? { ...a, ...actForm } : a))
      );
    } else {
      setActivities((prev) => [
        ...prev,
        { ...actForm, id: Date.now().toString() },
      ]);
    }
    setShowActModal(false);
    setEditActivity(null);
    setActForm({ name: '', emoji: '⭐', color: '#FFC312', points: 15 });
  }

  function deleteActivity(id) {
    setActivities((prev) => prev.filter((a) => a.id !== id));
    setConfirmDelete(null);
  }

  function getStatsData() {
    const now = new Date();
    let dates = [];
    if (statsRange === 'week') {
      dates = weekDates.map((d) => formatDate(d));
    } else if (statsRange === 'month') {
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        dates.push(formatDate(d));
      }
    } else {
      for (let i = 364; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        dates.push(formatDate(d));
      }
    }
    return dates.map((ds) => ({ date: ds, points: getPoints(ds) }));
  }

  const totalPoints = getTotalPoints();
  const level = getLevelInfo(totalPoints);
  const dayPts = getPoints(selectedDay);
  const rawPts = getRawPoints(selectedDay);
  const pct = (dayPts / DAY_MAX) * 100;
  const isCapped = rawPts >= DAY_MAX;

  return (
    <div
      style={{
        fontFamily: "'Outfit','Segoe UI',sans-serif",
        background: '#0A0A12',
        minHeight: '100vh',
        color: '#E8E8F0',
        maxWidth: 430,
        margin: '0 auto',
        position: 'relative',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#2a2a3a; border-radius:2px; }
        .tap:active { transform:scale(0.94); opacity:0.8; }
        @keyframes popIn { 0%{transform:scale(0.85);opacity:0} 60%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }
        @keyframes slideUp { from{transform:translateY(40px);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        .pop      { animation: popIn   0.3s ease forwards; }
        .slide-up { animation: slideUp 0.3s ease; }
        .fade-in  { animation: fadeIn  0.2s ease; }
        input, select { outline:none; }
      `}</style>

      {/* HEADER */}
      <div
        style={{
          background: 'linear-gradient(160deg,#0D0D1F,#111128)',
          padding: '20px 20px 14px',
          borderBottom: '1px solid #1A1A2E',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                letterSpacing: 3,
                color: '#6C63FF',
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              Daily Quest
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: -1,
                marginTop: 2,
              }}
            >
              XP Tracker ⚡
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#555', fontWeight: 500 }}>
              Total XP
            </div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 900,
                color: level.color,
                lineHeight: 1,
              }}
            >
              {totalPoints.toLocaleString()}
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: level.color,
                marginTop: 2,
              }}
            >
              {level.title}
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 10,
            height: 5,
            background: '#1A1A2E',
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              borderRadius: 3,
              transition: 'width 0.5s ease',
              width:
                level.max === Infinity
                  ? '100%'
                  : `${
                      ((totalPoints - level.min) / (level.max - level.min)) *
                      100
                    }%`,
              background: `linear-gradient(90deg,${level.color}88,${level.color})`,
            }}
          />
        </div>
        {level.next && (
          <div style={{ fontSize: 10, color: '#444', marginTop: 4 }}>
            {level.max - totalPoints} XP to {level.next}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          {[
            ['today', '🎯 Today'],
            ['stats', '📊 Stats'],
            ['manage', '⚙️ Activities'],
          ].map(([v, label]) => (
            <button
              key={v}
              className="tap"
              onClick={() => setView(v)}
              style={{
                flex: 1,
                padding: '8px 0',
                border: 'none',
                borderRadius: 10,
                cursor: 'pointer',
                fontFamily: 'inherit',
                background: view === v ? '#6C63FF' : '#1A1A2E',
                color: view === v ? '#fff' : '#666',
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TODAY VIEW */}
      {view === 'today' && (
        <div className="fade-in">
          {/* Week strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 12px 4px',
            }}
          >
            <button
              className="tap"
              onClick={() => setWeekOffset((w) => w - 1)}
              style={{
                background: '#1A1A2E',
                border: 'none',
                color: '#fff',
                width: 30,
                height: 30,
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 16,
              }}
            >
              ‹
            </button>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>
              {weekOffset === 0
                ? 'This Week'
                : weekOffset === -1
                ? 'Last Week'
                : weekOffset === 1
                ? 'Next Week'
                : weekDates[0].toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
            </span>
            <button
              className="tap"
              onClick={() => setWeekOffset((w) => w + 1)}
              style={{
                background: '#1A1A2E',
                border: 'none',
                color: '#fff',
                width: 30,
                height: 30,
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 16,
              }}
            >
              ›
            </button>
          </div>
          <div
            style={{
              display: 'flex',
              gap: 5,
              padding: '6px 12px 12px',
              overflowX: 'auto',
            }}
          >
            {weekDates.map((d, i) => {
              const ds = formatDate(d);
              const pts = getPoints(ds);
              const isToday = ds === formatDate(today);
              const isSel = ds === selectedDay;
              return (
                <button
                  key={i}
                  className="tap"
                  onClick={() => setSelectedDay(ds)}
                  style={{
                    flex: '0 0 auto',
                    width: 48,
                    padding: '7px 4px',
                    border: 'none',
                    borderRadius: 12,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    textAlign: 'center',
                    background: isSel
                      ? '#6C63FF'
                      : isToday
                      ? '#13132A'
                      : 'transparent',
                    outline: isToday && !isSel ? '1px solid #6C63FF33' : 'none',
                    color: isSel ? '#fff' : isToday ? '#A29BFE' : '#555',
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 600 }}>
                    {DAYS[d.getDay()]}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 800, marginTop: 2 }}>
                    {d.getDate()}
                  </div>
                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      marginTop: 2,
                      color:
                        pts >= DAY_MAX
                          ? '#f1c40f'
                          : isSel
                          ? '#fff'
                          : pts > 0
                          ? '#6C63FF'
                          : 'transparent',
                    }}
                  >
                    {pts >= DAY_MAX ? '🏆' : pts > 0 ? `${pts}` : '·'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Day progress */}
          <div style={{ padding: '0 16px 16px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <div>
                <span style={{ fontSize: 17, fontWeight: 800 }}>
                  {FULL_DAYS[new Date(selectedDay + 'T12:00:00').getDay()]}
                </span>
                <span style={{ fontSize: 13, color: '#555', marginLeft: 8 }}>
                  {new Date(selectedDay + 'T12:00:00').toLocaleDateString(
                    'en-US',
                    { month: 'short', day: 'numeric' }
                  )}
                </span>
              </div>
              <div>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 900,
                    color: isCapped ? '#f1c40f' : '#6C63FF',
                  }}
                >
                  {dayPts}
                </span>
                <span style={{ fontSize: 12, color: '#444' }}>/100 XP</span>
              </div>
            </div>
            <div
              style={{
                height: 8,
                background: '#1A1A2E',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  borderRadius: 4,
                  transition: 'width 0.4s ease',
                  width: `${pct}%`,
                  background: isCapped
                    ? 'linear-gradient(90deg,#f1c40f,#e67e22)'
                    : 'linear-gradient(90deg,#6C63FF,#A29BFE)',
                }}
              />
            </div>
            {isCapped && (
              <div
                style={{
                  fontSize: 11,
                  color: '#f1c40f',
                  fontWeight: 700,
                  marginTop: 6,
                  textAlign: 'center',
                }}
              >
                🏆 Perfect day — daily cap reached!
              </div>
            )}
          </div>

          {/* Activity grid */}
          <div style={{ padding: '0 16px 120px' }}>
            <div
              style={{
                fontSize: 11,
                color: '#444',
                fontWeight: 600,
                letterSpacing: 2,
                marginBottom: 12,
              }}
            >
              TAP TO LOG
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
              }}
            >
              {activities.map((act) => {
                const done = isDone(act.id);
                const logEntry = (logs[selectedDay] || []).find(
                  (e) => e.activityId === act.id
                );
                return (
                  <button
                    key={act.id}
                    className="tap"
                    onClick={() => logActivity(act)}
                    style={{
                      border: `1.5px solid ${done ? act.color : '#1A1A2E'}`,
                      borderRadius: 16,
                      padding: '16px 14px',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      background: done ? act.color + '1A' : '#0F0F1E',
                      textAlign: 'left',
                      position: 'relative',
                      transition: 'border-color 0.2s, background 0.2s',
                    }}
                  >
                    {done && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          background: act.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 900,
                          color: '#fff',
                        }}
                      >
                        ✓
                      </div>
                    )}
                    <div style={{ fontSize: 30, marginBottom: 8 }}>
                      {act.emoji}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: done ? act.color : '#CCC',
                      }}
                    >
                      {act.name}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: done ? act.color : '#3A3A4A',
                        marginTop: 3,
                      }}
                    >
                      +{act.points} XP
                    </div>
                    {done && logEntry?.time && (
                      <div
                        style={{
                          fontSize: 10,
                          color: act.color + '99',
                          marginTop: 5,
                        }}
                      >
                        Logged {logEntry.time}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Log list */}
            {(logs[selectedDay] || []).length > 0 && (
              <div style={{ marginTop: 24 }}>
                <div
                  style={{
                    fontSize: 11,
                    color: '#444',
                    fontWeight: 600,
                    letterSpacing: 2,
                    marginBottom: 10,
                  }}
                >
                  TODAY'S LOG
                </div>
                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  {(logs[selectedDay] || []).map((entry, i) => (
                    <div
                      key={entry.id}
                      className={
                        i === (logs[selectedDay] || []).length - 1 ? 'pop' : ''
                      }
                      style={{
                        background: '#0F0F1E',
                        borderRadius: 12,
                        padding: '10px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        border: `1px solid ${entry.color}22`,
                      }}
                    >
                      <span style={{ fontSize: 20 }}>{entry.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>
                          {entry.name}
                        </div>
                        {entry.time && (
                          <div style={{ fontSize: 11, color: '#444' }}>
                            {entry.time}
                          </div>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: entry.color,
                        }}
                      >
                        +{entry.points} XP
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STATS VIEW */}
      {view === 'stats' && (
        <div className="fade-in" style={{ padding: '16px 16px 100px' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {['week', 'month', 'year'].map((r) => (
              <button
                key={r}
                className="tap"
                onClick={() => setStatsRange(r)}
                style={{
                  flex: 1,
                  padding: '8px',
                  border: 'none',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: statsRange === r ? '#6C63FF' : '#1A1A2E',
                  color: statsRange === r ? '#fff' : '#666',
                  fontWeight: 600,
                  fontSize: 13,
                  textTransform: 'capitalize',
                }}
              >
                {r}
              </button>
            ))}
          </div>
          {(() => {
            const activeDays = Object.keys(logs).filter(
              (d) => getPoints(d) > 0
            );
            const avgXP =
              activeDays.length > 0
                ? Math.round(
                    activeDays.reduce((s, d) => s + getPoints(d), 0) /
                      activeDays.length
                  )
                : 0;
            const last7 = Array.from({ length: 7 }, (_, i) => {
              const d = new Date(today);
              d.setDate(today.getDate() - i);
              return formatDate(d);
            });
            const last7Active = last7.filter((d) => getPoints(d) > 0);
            const avg7 =
              last7Active.length > 0
                ? Math.round(
                    last7Active.reduce((s, d) => s + getPoints(d), 0) /
                      last7Active.length
                  )
                : 0;
            const bestDay = (() => {
              const b = getStatsData().reduce(
                (x, c) => (c.points > x.points ? c : x),
                { points: 0 }
              );
              return b.points > 0 ? `${b.points} XP` : '—';
            })();
            const perfectDays = Object.keys(logs).filter(
              (d) => getPoints(d) >= DAY_MAX
            ).length;
            const cards = [
              {
                label: 'Avg XP / day',
                value: avgXP > 0 ? `${avgXP} XP` : '—',
                color: level.color,
                icon: '⚡',
                sub: `${activeDays.length} active days`,
              },
              {
                label: 'Level',
                value: level.title,
                color: level.color,
                icon: '🏆',
                sub: level.next
                  ? `${level.max - totalPoints} to ${level.next}`
                  : 'Max level',
              },
              {
                label: 'Avg XP · 7 days',
                value: avg7 > 0 ? `${avg7} XP` : '—',
                color: '#54A0FF',
                icon: '📈',
                sub: `${last7Active.length}/7 days logged`,
              },
              {
                label: 'Perfect Days',
                value: perfectDays,
                color: '#f1c40f',
                icon: '🌟',
                sub: '100 XP days',
              },
            ];
            return (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                {cards.map((c) => (
                  <div
                    key={c.label}
                    style={{
                      background: '#0F0F1E',
                      borderRadius: 14,
                      padding: '14px',
                      border: `1px solid ${c.color}22`,
                    }}
                  >
                    <div style={{ fontSize: 22 }}>{c.icon}</div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 900,
                        color: c.color,
                        marginTop: 6,
                      }}
                    >
                      {c.value}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#444',
                        marginTop: 2,
                        fontWeight: 500,
                      }}
                    >
                      {c.label}
                    </div>
                    <div style={{ fontSize: 10, color: '#333', marginTop: 3 }}>
                      {c.sub}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
          <div
            style={{
              background: '#0F0F1E',
              borderRadius: 16,
              padding: '16px',
              border: '1px solid #1A1A2E',
              marginBottom: 12,
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#444',
                marginBottom: 14,
                letterSpacing: 2,
              }}
            >
              XP —{' '}
              {statsRange === 'week'
                ? 'THIS WEEK'
                : statsRange === 'month'
                ? 'LAST 30 DAYS'
                : 'LAST YEAR'}
            </div>
            <XPChart data={getStatsData()} range={statsRange} />
          </div>
          <div
            style={{
              background: '#0F0F1E',
              borderRadius: 16,
              padding: '16px',
              border: '1px solid #1A1A2E',
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#444',
                marginBottom: 14,
                letterSpacing: 2,
              }}
            >
              ACTIVITY BREAKDOWN
            </div>
            <ActivityBreakdown logs={logs} />
          </div>

          {/* Contribution Heatmap */}
          {(() => {
            const allDates = Object.keys(logs)
              .filter((d) => (logs[d] || []).length > 0)
              .sort();
            const firstYear =
              allDates.length > 0
                ? parseInt(allDates[0].slice(0, 4))
                : today.getFullYear();
            const currYear = today.getFullYear();
            const years = Array.from(
              { length: currYear - firstYear + 1 },
              (_, i) => firstYear + i
            );
            const activeYear = heatmapYear ?? currYear;
            return (
              <div
                style={{
                  background: '#0F0F1E',
                  borderRadius: 16,
                  padding: '16px',
                  border: '1px solid #1A1A2E',
                  marginTop: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: '#444',
                      letterSpacing: 2,
                    }}
                  >
                    CONTRIBUTION HEATMAP
                  </div>
                  {/* Year selector */}
                  <div style={{ display: 'flex', gap: 4 }}>
                    {years.map((y) => (
                      <button
                        key={y}
                        className="tap"
                        onClick={() => setHeatmapYear(y)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 8,
                          border: 'none',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          fontSize: 11,
                          fontWeight: 700,
                          background: activeYear === y ? '#6C63FF' : '#1A1A2E',
                          color: activeYear === y ? '#fff' : '#555',
                        }}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Activity filter chips */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 6,
                    marginBottom: 14,
                  }}
                >
                  <button
                    className="tap"
                    onClick={() => setHeatmapFilter([])}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 20,
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: 11,
                      fontWeight: 700,
                      background:
                        heatmapFilter.length === 0 ? '#6C63FF' : '#1A1A2E',
                      color: heatmapFilter.length === 0 ? '#fff' : '#666',
                    }}
                  >
                    All
                  </button>
                  {activities.map((act) => {
                    const sel = heatmapFilter.includes(act.id);
                    return (
                      <button
                        key={act.id}
                        className="tap"
                        onClick={() => {
                          setHeatmapFilter((prev) =>
                            prev.includes(act.id)
                              ? prev.filter((id) => id !== act.id)
                              : [...prev, act.id]
                          );
                        }}
                        style={{
                          padding: '5px 11px',
                          borderRadius: 20,
                          border: `1px solid ${sel ? act.color : '#2A2A3A'}`,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          fontSize: 11,
                          fontWeight: 700,
                          background: sel ? act.color + '22' : 'transparent',
                          color: sel ? act.color : '#555',
                        }}
                      >
                        {act.emoji} {act.name}
                      </button>
                    );
                  })}
                </div>
                <ContributionHeatmap
                  logs={logs}
                  activities={activities}
                  filter={heatmapFilter}
                  year={activeYear}
                />
              </div>
            );
          })()}
        </div>
      )}

      {/* MANAGE VIEW */}
      {view === 'manage' && (
        <div className="fade-in" style={{ padding: '16px 16px 120px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: '#444',
                fontWeight: 600,
                letterSpacing: 2,
              }}
            >
              YOUR ACTIVITIES
            </div>
            <button
              className="tap"
              onClick={() => {
                setEditActivity(null);
                setActForm({
                  name: '',
                  emoji: '⭐',
                  color: '#FFC312',
                  points: 15,
                });
                setShowActModal(true);
              }}
              style={{
                background: '#6C63FF',
                border: 'none',
                color: '#fff',
                borderRadius: 10,
                padding: '8px 14px',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              + Add New
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activities.map((act) => (
              <div
                key={act.id}
                style={{
                  background: '#0F0F1E',
                  borderRadius: 14,
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  border: `1px solid ${act.color}22`,
                }}
              >
                <div style={{ fontSize: 26 }}>{act.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {act.name}
                  </div>
                  <div
                    style={{ fontSize: 12, color: act.color, fontWeight: 700 }}
                  >
                    +{act.points} XP
                  </div>
                </div>
                <button
                  className="tap"
                  onClick={() => {
                    setEditActivity(act);
                    setActForm({
                      name: act.name,
                      emoji: act.emoji,
                      color: act.color,
                      points: act.points,
                    });
                    setShowActModal(true);
                  }}
                  style={{
                    background: '#1A1A2E',
                    border: 'none',
                    color: '#888',
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  ✎
                </button>
                <button
                  className="tap"
                  onClick={() => setConfirmDelete(act.id)}
                  style={{
                    background: '#1A1A2E',
                    border: 'none',
                    color: '#555',
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          {confirmDelete && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: '#000C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 200,
              }}
            >
              <div
                className="slide-up"
                style={{
                  background: '#13132A',
                  borderRadius: 16,
                  padding: '24px',
                  margin: '0 24px',
                  textAlign: 'center',
                  border: '1px solid #2A2A3A',
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 12 }}>🗑️</div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                  Delete activity?
                </div>
                <div style={{ fontSize: 13, color: '#555', marginBottom: 20 }}>
                  Past logs won't be removed.
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className="tap"
                    onClick={() => setConfirmDelete(null)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '1px solid #2A2A3A',
                      borderRadius: 12,
                      background: 'transparent',
                      color: '#888',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className="tap"
                    onClick={() => deleteActivity(confirmDelete)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: 'none',
                      borderRadius: 12,
                      background: '#FF6B6B',
                      color: '#fff',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADD/EDIT ACTIVITY MODAL */}
      {showActModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#000B',
            display: 'flex',
            alignItems: 'flex-end',
            zIndex: 100,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowActModal(false);
              setEditActivity(null);
            }
          }}
        >
          <div
            className="slide-up"
            style={{
              width: '100%',
              maxWidth: 430,
              margin: '0 auto',
              background: '#13132A',
              borderRadius: '20px 20px 0 0',
              padding: '20px 20px 40px',
              border: '1px solid #1A1A2E',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800 }}>
                {editActivity ? 'Edit Activity' : 'New Activity'}
              </div>
              <button
                onClick={() => {
                  setShowActModal(false);
                  setEditActivity(null);
                }}
                style={{
                  background: '#1A1A2E',
                  border: 'none',
                  color: '#888',
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 18,
                }}
              >
                ×
              </button>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 11,
                  color: '#666',
                  fontWeight: 600,
                  marginBottom: 6,
                  letterSpacing: 1,
                }}
              >
                NAME
              </div>
              <input
                value={actForm.name}
                onChange={(e) =>
                  setActForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Yoga"
                style={{
                  width: '100%',
                  background: '#0A0A12',
                  border: '1px solid #2A2A3A',
                  color: '#E8E8F0',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 14,
                  fontFamily: 'inherit',
                }}
              />
            </div>
            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 11,
                  color: '#666',
                  fontWeight: 600,
                  marginBottom: 6,
                  letterSpacing: 1,
                }}
              >
                EMOJI
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={em}
                    className="tap"
                    onClick={() => setActForm((f) => ({ ...f, emoji: em }))}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      border: `1.5px solid ${
                        actForm.emoji === em ? '#6C63FF' : '#2A2A3A'
                      }`,
                      background:
                        actForm.emoji === em ? '#6C63FF22' : '#0A0A12',
                      cursor: 'pointer',
                      fontSize: 18,
                    }}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 11,
                  color: '#666',
                  fontWeight: 600,
                  marginBottom: 6,
                  letterSpacing: 1,
                }}
              >
                COLOR
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    className="tap"
                    onClick={() => setActForm((f) => ({ ...f, color: c }))}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: c,
                      border: `2.5px solid ${
                        actForm.color === c ? '#fff' : 'transparent'
                      }`,
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: 11,
                  color: '#666',
                  fontWeight: 600,
                  marginBottom: 6,
                  letterSpacing: 1,
                }}
              >
                XP POINTS —{' '}
                <span
                  style={{
                    color: actForm.color,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  {actForm.points} XP
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={actForm.points}
                onChange={(e) =>
                  setActForm((f) => ({ ...f, points: Number(e.target.value) }))
                }
                style={{ width: '100%', accentColor: actForm.color }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 10,
                  color: '#333',
                  marginTop: 4,
                }}
              >
                {[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>
            <button
              className="tap"
              onClick={saveActivity}
              style={{
                width: '100%',
                padding: '14px',
                border: 'none',
                borderRadius: 14,
                background: 'linear-gradient(135deg,#6C63FF,#A29BFE)',
                color: '#fff',
                fontWeight: 700,
                fontSize: 16,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {editActivity ? 'Save Changes' : 'Add Activity ⚡'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function XPChart({ data, range }) {
  if (!data.length) return null;
  const maxPts = Math.max(...data.map((d) => d.points), 1);
  if (range === 'year') {
    const weeks = [];
    for (let i = 0; i < data.length; i += 7) weeks.push(data.slice(i, i + 7));
    const col = (p) =>
      p === 0
        ? '#1A1A2E'
        : p < 25
        ? '#312E81'
        : p < 50
        ? '#4338CA'
        : p < 100
        ? '#6C63FF'
        : '#f1c40f';
    return (
      <div style={{ overflowX: 'auto' }}>
        <div style={{ display: 'flex', gap: 3, minWidth: weeks.length * 14 }}>
          {weeks.map((week, wi) => (
            <div
              key={wi}
              style={{ display: 'flex', flexDirection: 'column', gap: 3 }}
            >
              {week.map((day, di) => (
                <div
                  key={di}
                  title={`${day.date}: ${day.points} XP`}
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 3,
                    background: col(day.points),
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <div
          style={{
            display: 'flex',
            gap: 6,
            marginTop: 10,
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 10, color: '#444' }}>Less</span>
          {['#1A1A2E', '#312E81', '#4338CA', '#6C63FF', '#f1c40f'].map((c) => (
            <div
              key={c}
              style={{ width: 11, height: 11, borderRadius: 3, background: c }}
            />
          ))}
          <span style={{ fontSize: 10, color: '#444' }}>More</span>
        </div>
      </div>
    );
  }
  const barW = range === 'week' ? 32 : 7;
  const gap = range === 'week' ? 8 : 2;
  return (
    <div style={{ overflowX: 'auto' }}>
      <div
        style={{ display: 'flex', alignItems: 'flex-end', gap, height: 100 }}
      >
        {data.map((d, i) => {
          const h = Math.max(3, (d.points / maxPts) * 90);
          const isToday = d.date === formatDate(today);
          const capped = d.points >= 100;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: range === 'month' ? '0 0 auto' : 1,
              }}
            >
              {d.points > 0 && range === 'week' && (
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    color: capped ? '#f1c40f' : '#6C63FF',
                    marginBottom: 3,
                  }}
                >
                  {d.points}
                </div>
              )}
              <div
                style={{
                  width: barW,
                  height: h,
                  borderRadius: 4,
                  transition: 'height 0.3s',
                  background: capped
                    ? 'linear-gradient(180deg,#f1c40f,#e67e22)'
                    : isToday
                    ? 'linear-gradient(180deg,#A29BFE,#6C63FF)'
                    : d.points > 0
                    ? '#6C63FF55'
                    : '#1A1A2E',
                }}
              />
              {range === 'week' && (
                <div
                  style={{
                    fontSize: 9,
                    marginTop: 4,
                    color: isToday ? '#A29BFE' : '#444',
                    fontWeight: isToday ? 700 : 400,
                  }}
                >
                  {DAYS[new Date(d.date + 'T12:00:00').getDay()]}
                </div>
              )}
              {range === 'month' && i % 5 === 0 && (
                <div style={{ fontSize: 8, marginTop: 4, color: '#333' }}>
                  {new Date(d.date + 'T12:00:00').getDate()}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ContributionHeatmap({ logs, activities, filter, year }) {
  const now = new Date();
  const displayYear = year ?? now.getFullYear();
  // Build all days of the given year (Jan 1 – Dec 31, capped at today)
  const yearStart = new Date(displayYear, 0, 1);
  const yearEnd = new Date(
    Math.min(new Date(displayYear, 11, 31).getTime(), now.getTime())
  );
  const days = [];
  for (let d = new Date(yearStart); d <= yearEnd; d.setDate(d.getDate() + 1)) {
    const cur = new Date(d);
    const ds = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(cur.getDate()).padStart(2, '0')}`;
    const dayLogs = logs[ds] || [];
    // filter
    const filtered =
      filter.length === 0
        ? dayLogs
        : dayLogs.filter((e) => filter.includes(e.activityId));
    // For coloring: count distinct activities done (or total XP when all)
    const count = filtered.length;
    // dominant color: most XP activity in filtered set
    let color = '#1A1A2E';
    if (count > 0) {
      if (filter.length === 1) {
        const act = activities.find((a) => a.id === filter[0]);
        color = act ? act.color : '#6C63FF';
      } else if (filter.length > 1) {
        // pick color of highest-points activity done that day
        const best = filtered.reduce(
          (b, e) => (e.points > b.points ? e : b),
          filtered[0]
        );
        color = best.color;
      } else {
        // all — use XP intensity with purple theme
        color = null; // handled below
      }
    }
    days.push({ date: ds, count, color, d: cur });
  }

  // Build weeks grid: pad so first day aligns to its weekday
  const firstDay = yearStart.getDay(); // 0=Sun — align Jan 1 to correct column
  const padded = [...Array(firstDay).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));

  // Month labels
  const monthLabels = [];
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const firstReal = week.find((d) => d !== null);
    if (firstReal) {
      const m = firstReal.d.getMonth();
      if (m !== lastMonth) {
        monthLabels.push({
          wi,
          label: firstReal.d.toLocaleDateString('en-US', { month: 'short' }),
        });
        lastMonth = m;
      }
    }
  });

  const maxCount = Math.max(...days.map((d) => d.count), 1);

  function getCellColor(day) {
    if (!day || day.count === 0) return '#1A1A2E';
    if (filter.length === 0) {
      // XP-based intensity purple
      const xp = (logs[day.date] || []).reduce((s, e) => s + e.points, 0);
      const intensity = Math.min(xp / 100, 1);
      if (intensity < 0.25) return '#1e1b4b';
      if (intensity < 0.5) return '#3730a3';
      if (intensity < 0.75) return '#6C63FF';
      return '#a5b4fc';
    }
    // activity color with intensity
    const intensity = Math.min(day.count / Math.max(maxCount, 1), 1);
    const hex = day.color;
    // blend with opacity via mixing with background
    if (intensity < 0.4) return hex + '66';
    if (intensity < 0.7) return hex + 'AA';
    return hex;
  }

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  const [tooltip, setTooltip] = useState(null);

  return (
    <div>
      {/* Day labels + scrollable grid together */}
      <div style={{ display: 'flex', gap: 0 }}>
        {/* Fixed day-of-week labels */}
        <div
          style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}
        >
          <div style={{ height: 14, marginBottom: 4 }} />
          {/* spacer matching month label row */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              marginRight: 4,
              justifyContent: 'space-around',
              height: 7 * 14 - 3,
            }}
          >
            {['', 'M', '', 'W', '', 'F', ''].map((d, i) => (
              <div
                key={i}
                style={{
                  height: 11,
                  fontSize: 8,
                  color: '#444',
                  fontWeight: 600,
                  lineHeight: '11px',
                }}
              >
                {d}
              </div>
            ))}
          </div>
        </div>
        {/* Scrollable area: month labels + grid columns together */}
        <div style={{ overflowX: 'auto', flex: 1 }}>
          <div style={{ minWidth: weeks.length * 14 }}>
            {/* Month labels row */}
            <div style={{ display: 'flex', gap: 3, marginBottom: 4 }}>
              {weeks.map((_, wi) => {
                const lbl = monthLabels.find((m) => m.wi === wi);
                return (
                  <div
                    key={wi}
                    style={{
                      width: 11,
                      flex: '0 0 11px',
                      fontSize: 8,
                      color: '#555',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'visible',
                    }}
                  >
                    {lbl ? lbl.label : ''}
                  </div>
                );
              })}
            </div>
            {/* Grid columns */}
            <div style={{ display: 'flex', gap: 3 }}>
              {weeks.map((week, wi) => (
                <div
                  key={wi}
                  style={{ display: 'flex', flexDirection: 'column', gap: 3 }}
                >
                  {Array.from({ length: 7 }, (_, di) => {
                    const day = week[di] || null;
                    const bg = getCellColor(day);
                    const isToday = day && day.date === todayStr;
                    return (
                      <div
                        key={di}
                        onMouseEnter={() =>
                          day &&
                          setTooltip({
                            date: day.date,
                            count: day.count,
                            d: day.d,
                          })
                        }
                        onMouseLeave={() => setTooltip(null)}
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: 3,
                          background: day ? bg : 'transparent',
                          border: isToday ? '1px solid #fff5' : 'none',
                          cursor: day && day.count > 0 ? 'default' : 'default',
                          transition: 'background 0.2s',
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Tooltip */}
      {tooltip && (
        <div
          style={{
            marginTop: 8,
            fontSize: 11,
            color: '#888',
            textAlign: 'center',
          }}
        >
          {tooltip.count > 0 ? (
            <span>
              <span style={{ color: '#E8E8F0', fontWeight: 700 }}>
                {tooltip.count}{' '}
                {tooltip.count === 1 ? 'activity' : 'activities'}
              </span>{' '}
              on{' '}
              {tooltip.d.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          ) : (
            <span>
              No activity on{' '}
              {tooltip.d.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>
      )}
      {/* Legend */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginTop: 10,
          justifyContent: 'flex-end',
        }}
      >
        <span style={{ fontSize: 10, color: '#444' }}>Less</span>
        {filter.length === 0
          ? ['#1A1A2E', '#1e1b4b', '#3730a3', '#6C63FF', '#a5b4fc'].map((c) => (
              <div
                key={c}
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 3,
                  background: c,
                }}
              />
            ))
          : (() => {
              const baseColor =
                filter.length === 1
                  ? activities.find((a) => a.id === filter[0])?.color ||
                    '#6C63FF'
                  : '#6C63FF';
              return [
                '#1A1A2E',
                baseColor + '44',
                baseColor + '77',
                baseColor + 'AA',
                baseColor,
              ].map((c) => (
                <div
                  key={c}
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 3,
                    background: c,
                  }}
                />
              ));
            })()}
        <span style={{ fontSize: 10, color: '#444' }}>More</span>
      </div>
    </div>
  );
}

function ActivityBreakdown({ logs }) {
  const counts = {};
  Object.values(logs)
    .flat()
    .forEach((e) => {
      if (!counts[e.name])
        counts[e.name] = {
          points: 0,
          count: 0,
          color: e.color,
          emoji: e.emoji,
        };
      counts[e.name].points += e.points;
      counts[e.name].count += 1;
    });
  const sorted = Object.entries(counts).sort((a, b) => b[1].count - a[1].count);
  const maxCount = sorted[0]?.[1]?.count || 1;
  if (!sorted.length)
    return (
      <div
        style={{
          color: '#444',
          fontSize: 13,
          textAlign: 'center',
          padding: '10px 0',
        }}
      >
        Log activities to see breakdown
      </div>
    );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {sorted.map(([name, d]) => (
        <div key={name}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 5,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              {d.emoji} {name}
            </span>
            <span style={{ fontSize: 12, color: d.color, fontWeight: 700 }}>
              {d.count}× · {d.points} XP
            </span>
          </div>
          <div
            style={{
              height: 6,
              background: '#1A1A2E',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${(d.count / maxCount) * 100}%`,
                background: d.color,
                borderRadius: 3,
                transition: 'width 0.4s',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
