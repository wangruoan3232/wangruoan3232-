'use client';
import { useState, useEffect } from 'react';
import { getProfile, UserProfile, Reading } from '@/lib/storage';
import { getCardById } from '@/data/tarot';
import TarotCardDisplay from '@/components/TarotCardDisplay';

const MONTHS_ZH = ['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'];

function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}年${MONTHS_ZH[d.getMonth()]}${d.getDate()}日 ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
}

function themeColor(index: number): string {
  const colors = ['#c9a84c', '#a855f7', '#3498db', '#27ae60', '#e74c3c', '#e67e22', '#16a085', '#8e44ad'];
  return colors[index % colors.length];
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selected, setSelected] = useState<Reading | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProfile(getProfile());
  }, []);

  if (!mounted) return null;

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">◉</div>
        <h1 className="font-cinzel text-2xl text-[var(--gold)] mb-4">尚无记录</h1>
        <p className="text-[var(--text-muted)] mb-8">先进行一次占卜，你的旅程记录将在这里显示。</p>
        <a href="/reading" className="px-6 py-3 rounded-xl font-cinzel tracking-widest text-sm" style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c97a)', color: '#0a0714', fontWeight: 700 }}>
          开始占卜
        </a>
      </div>
    );
  }

  const readings = profile.readings;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">◉</div>
        <h1 className="font-cinzel text-3xl gold-gradient mb-2">我的记录</h1>
        <p className="text-[var(--text-muted)] text-sm">
          欢迎回来，<span className="text-[var(--gold)]">{profile.name}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { num: readings.length, label: '占卜次数' },
          {
            num: new Set(readings.flatMap(r => r.cards)).size,
            label: '出现过的牌',
          },
          {
            num: Math.ceil((Date.now() - profile.createdAt) / (1000 * 60 * 60 * 24)),
            label: '探索天数',
          },
        ].map(stat => (
          <div key={stat.label} className="glass-card p-4 text-center">
            <div className="font-cinzel text-3xl gold-gradient font-bold">{stat.num}</div>
            <div className="text-[var(--text-muted)] text-xs mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {readings.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-[var(--text-muted)] mb-6">还没有占卜记录，去开始你的第一次旅程吧。</p>
          <a href="/reading" className="px-6 py-3 rounded-xl font-cinzel tracking-widest text-sm" style={{ background: 'linear-gradient(135deg, #c9a84c, #e8c97a)', color: '#0a0714', fontWeight: 700 }}>
            开始占卜
          </a>
        </div>
      ) : (
        <>
          <h2 className="font-cinzel text-base text-[var(--text-muted)] tracking-widest mb-6">✦ 命运时间轴</h2>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: 'linear-gradient(to bottom, rgba(201,168,76,0.5), rgba(107,33,168,0.2), transparent)' }} />

            <div className="space-y-6 pl-14">
              {readings.map((reading, idx) => {
                const color = themeColor(idx);
                const cards = reading.cards.map(id => getCardById(id)).filter(Boolean);
                return (
                  <div key={reading.id} className="relative">
                    {/* Timeline dot */}
                    <div
                      className="absolute -left-9 top-4 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      style={{ borderColor: color, background: `${color}22` }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                    </div>

                    {/* Card */}
                    <button
                      className="w-full text-left glass-card p-4 md:p-5 card-glow"
                      onClick={() => setSelected(selected?.id === reading.id ? null : reading)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span
                              className="text-xs px-2 py-0.5 rounded-full border font-cinzel"
                              style={{ borderColor: `${color}60`, color, background: `${color}15` }}
                            >
                              {reading.theme}
                            </span>
                            <span className="text-[var(--text-muted)] text-xs">{formatDate(reading.timestamp)}</span>
                          </div>
                          <p className="text-[var(--text-primary)] text-sm leading-relaxed truncate">{reading.question}</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {cards.slice(0, 3).map(card => card && (
                            <div key={card.id} className="w-8 h-12">
                              <TarotCardDisplay card={card} revealed size="sm" />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Expanded content */}
                      {selected?.id === reading.id && (
                        <div className="mt-4 border-t border-[rgba(201,168,76,0.1)] pt-4 space-y-3">
                          {/* Cards row */}
                          <div className="flex gap-3 flex-wrap">
                            {cards.map(card => card && (
                              <div key={card.id} className="flex items-center gap-2">
                                <TarotCardDisplay card={card} revealed size="sm" />
                                <div>
                                  <p className="text-[var(--gold)] text-xs font-cinzel">{card.nameZh}</p>
                                  <p className="text-[var(--text-muted)] text-[10px]">{card.keywordsZh.slice(0, 2).join(' · ')}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="p-3 rounded-xl bg-[rgba(107,33,168,0.08)] border border-[rgba(107,33,168,0.15)]">
                            <p className="text-[var(--text-primary)] text-xs leading-relaxed line-clamp-6 whitespace-pre-wrap">
                              {reading.interpretation}
                            </p>
                          </div>
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Frequent cards */}
          {readings.length >= 3 && (
            <div className="mt-10 glass-card p-5 md:p-6">
              <h3 className="font-cinzel text-sm text-[var(--gold)] tracking-wider mb-4">✦ 你的常见牌</h3>
              <div className="flex flex-wrap gap-3">
                {Object.entries(
                  readings.flatMap(r => r.cards).reduce((acc: Record<string, number>, id) => {
                    acc[id] = (acc[id] || 0) + 1;
                    return acc;
                  }, {})
                )
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 6)
                  .map(([id, count]) => {
                    const card = getCardById(id);
                    if (!card) return null;
                    return (
                      <div key={id} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)]">
                        <TarotCardDisplay card={card} revealed size="sm" />
                        <div>
                          <p className="text-[var(--gold)] text-xs font-cinzel">{card.nameZh}</p>
                          <p className="text-[var(--text-muted)] text-[10px]">出现 {count} 次</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
