'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProfile, createProfile } from '@/lib/storage';
import UserSetup from '@/components/UserSetup';

const features = [
  {
    icon: '⟐',
    title: '三牌占卜',
    desc: '抽取三张塔罗牌，结合你的问题进行综合解读，洞见过去、现在与未来。',
    href: '/reading',
    color: '#c9a84c',
  },
  {
    icon: '☽',
    title: '牌义查询',
    desc: '探索全部 78 张塔罗牌的深层含义，随时查阅你感兴趣的任何一张牌。',
    href: '/cards',
    color: '#a855f7',
  },
  {
    icon: '◈',
    title: '图片解读',
    desc: '上传你手中的塔罗牌图片，获得 AI 驱动的专业解读与个性化建议。',
    href: '/upload',
    color: '#3498db',
  },
  {
    icon: '◉',
    title: '我的记录',
    desc: '每一次咨询都会被记录，形成你独一无二的人生时间轴，供随时回顾。',
    href: '/profile',
    color: '#27ae60',
  },
];

const floatingSymbols = ['✦', '☽', '✧', '⟐', '◈', '✦', '☾', '✧'];

export default function HomePage() {
  const [userName, setUserName] = useState<string | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const profile = getProfile();
    if (profile) {
      setUserName(profile.name);
    } else {
      setShowSetup(true);
    }
  }, []);

  function handleSetupDone(name: string) {
    setUserName(name);
    setShowSetup(false);
  }

  if (!mounted) return null;

  return (
    <>
      {showSetup && <UserSetup onDone={handleSetupDone} />}

      {/* Hero */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Floating decorations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {floatingSymbols.map((s, i) => (
            <span
              key={i}
              className="absolute text-[var(--gold)] opacity-10 font-cinzel select-none"
              style={{
                left: `${10 + (i * 12)}%`,
                top: `${15 + (i % 4) * 20}%`,
                fontSize: `${12 + (i % 3) * 8}px`,
                animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.4}s`,
              }}
            >
              {s}
            </span>
          ))}
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="text-6xl mb-6 animate-float">✦</div>

          <h1 className="font-cinzel text-5xl md:text-7xl font-bold tracking-widest mb-4">
            <span className="gold-gradient">ARCANA</span>
          </h1>

          <p className="text-lg text-[var(--text-muted)] tracking-[0.3em] mb-3 font-cinzel">
            神 秘 塔 罗
          </p>

          <div className="w-32 h-px mx-auto mb-8" style={{ background: 'linear-gradient(90deg, transparent, #c9a84c, transparent)' }} />

          {userName && (
            <p className="text-[var(--text-muted)] text-base mb-4">
              欢迎回来，<span className="text-[var(--gold)]">{userName}</span>
            </p>
          )}

          <p className="text-[var(--text-primary)] text-lg md:text-xl leading-relaxed mb-10 max-w-2xl mx-auto" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            每一张牌，都是宇宙对你的低语。<br />
            让古老的象征符号，照亮你内心深处的真相。
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/reading"
              className="px-8 py-4 rounded-xl font-cinzel tracking-widest text-sm transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                color: '#0a0714',
                fontWeight: 700,
                boxShadow: '0 4px 20px rgba(201,168,76,0.3)',
              }}
            >
              ✦ 开始占卜
            </Link>
            <Link
              href="/cards"
              className="px-8 py-4 rounded-xl font-cinzel tracking-widest text-sm border border-[rgba(201,168,76,0.3)] text-[var(--gold)] transition-all hover:bg-[rgba(201,168,76,0.1)] hover:scale-105"
            >
              ☽ 探索牌义
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="text-center mb-12">
          <div className="w-16 h-px mx-auto mb-6" style={{ background: 'linear-gradient(90deg, transparent, #c9a84c, transparent)' }} />
          <h2 className="font-cinzel text-2xl tracking-widest text-[var(--text-primary)] mb-3">
            探索你的命运之路
          </h2>
          <p className="text-[var(--text-muted)] text-sm">每一次探索，都是与内心深处的相遇</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(f => (
            <Link key={f.href} href={f.href} className="glass-card p-6 card-glow flex flex-col gap-3">
              <div
                className="text-3xl w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: `${f.color}22`, color: f.color, border: `1px solid ${f.color}44` }}
              >
                {f.icon}
              </div>
              <h3 className="font-cinzel text-base tracking-wide" style={{ color: f.color }}>
                {f.title}
              </h3>
              <p className="text-[var(--text-muted)] text-sm leading-relaxed">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Tarot system intro */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <div className="glass-card mystic-border p-8 md:p-12">
          <div className="text-center mb-8">
            <span className="text-3xl">☿</span>
            <h2 className="font-cinzel text-xl tracking-widest mt-3 text-[var(--gold)]">关于塔罗牌系统</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { num: '22', label: '大阿尔卡那', desc: '代表人生的重大主题与命运转折' },
              { num: '56', label: '小阿尔卡那', desc: '四种元素，涵盖日常生活的方方面面' },
              { num: '78', label: '完整体系', desc: '权杖·圣杯·宝剑·星币，四套花色' },
            ].map(item => (
              <div key={item.num}>
                <div className="font-cinzel text-4xl gold-gradient font-bold mb-1">{item.num}</div>
                <div className="text-[var(--text-primary)] text-sm font-semibold mb-1">{item.label}</div>
                <div className="text-[var(--text-muted)] text-xs leading-relaxed">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
