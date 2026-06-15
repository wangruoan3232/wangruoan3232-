'use client';
import { useState, useEffect } from 'react';
import { drawRandomCards, TarotCard } from '@/data/tarot';
import { getProfile, addReading } from '@/lib/storage';
import TarotCardDisplay from '@/components/TarotCardDisplay';

const QUESTION_TYPES = [
  { value: 'general', label: '综合指引', desc: '过去 · 现在 · 未来' },
  { value: 'love', label: '感情与关系', desc: '现状 · 阻碍 · 建议' },
  { value: 'career', label: '事业与财运', desc: '机遇 · 挑战 · 结果' },
  { value: 'growth', label: '个人成长', desc: '内心 · 外在 · 潜力' },
];

const SPREAD_POSITIONS: Record<string, string[]> = {
  general: ['过去', '现在', '未来'],
  love: ['现状', '阻碍', '建议'],
  career: ['机遇', '挑战', '结果'],
  growth: ['内心', '外在', '潜力'],
};

type Step = 'question' | 'drawing' | 'reading' | 'result';

export default function ReadingPage() {
  const [step, setStep] = useState<Step>('question');
  const [question, setQuestion] = useState('');
  const [questionType, setQuestionType] = useState('general');
  const [cards, setCards] = useState<TarotCard[]>([]);
  const [revealIndex, setRevealIndex] = useState(-1);
  const [interpretation, setInterpretation] = useState('');
  const [theme, setTheme] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userName, setUserName] = useState('');
  const [history, setHistory] = useState<{ theme: string; question: string }[]>([]);

  useEffect(() => {
    const profile = getProfile();
    if (profile) {
      setUserName(profile.name);
      setHistory(profile.readings.slice(0, 5).map(r => ({ theme: r.theme, question: r.question })));
    }
  }, []);

  async function handleDraw() {
    if (!question.trim()) { setError('请先描述你的问题或困惑'); return; }
    setError('');
    const drawn = drawRandomCards(3);
    setCards(drawn);
    setStep('drawing');

    // Reveal cards one by one
    for (let i = 0; i < 3; i++) {
      await new Promise(r => setTimeout(r, 800 + i * 600));
      setRevealIndex(i);
    }
    await new Promise(r => setTimeout(r, 600));
    setStep('reading');
    await getReading(drawn);
  }

  async function getReading(drawnCards: TarotCard[]) {
    setLoading(true);
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          cards: drawnCards,
          userName,
          history,
          questionType,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setInterpretation(data.interpretation);
      setTheme(data.theme);

      // Save to history
      const profile = getProfile();
      if (profile) {
        addReading({
          question,
          cards: drawnCards.map(c => c.id),
          interpretation: data.interpretation,
          theme: data.theme,
          questionType,
        });
      }
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : '解读失败，请重试');
      setStep('question');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep('question');
    setQuestion('');
    setCards([]);
    setRevealIndex(-1);
    setInterpretation('');
    setTheme('');
    setError('');
  }

  const positions = SPREAD_POSITIONS[questionType];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">⟐</div>
        <h1 className="font-cinzel text-3xl gold-gradient mb-2">三牌占卜</h1>
        <p className="text-[var(--text-muted)] text-sm tracking-wider">
          让星辰为你指引方向
        </p>
      </div>

      {/* Question Step */}
      {step === 'question' && (
        <div className="glass-card mystic-border p-6 md:p-8">
          <h2 className="font-cinzel text-lg text-[var(--gold)] mb-6 text-center">告诉我你的问题</h2>

          {/* Question type */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
            {QUESTION_TYPES.map(qt => (
              <button
                key={qt.value}
                onClick={() => setQuestionType(qt.value)}
                className={`p-3 rounded-xl text-center transition-all border text-sm ${
                  questionType === qt.value
                    ? 'border-[var(--gold)] bg-[rgba(201,168,76,0.15)] text-[var(--gold)]'
                    : 'border-[rgba(201,168,76,0.15)] text-[var(--text-muted)] hover:border-[rgba(201,168,76,0.3)]'
                }`}
              >
                <div className="font-cinzel text-xs mb-1">{qt.label}</div>
                <div className="text-[10px] opacity-70">{qt.desc}</div>
              </button>
            ))}
          </div>

          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder={`请描述你想探寻的问题...\n例如：我最近感情上很迷茫，不知道是否该继续这段关系。`}
            rows={4}
            className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[rgba(201,168,76,0.2)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] text-sm leading-relaxed resize-none mb-4"
          />

          {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}

          <div className="text-center">
            <p className="text-[var(--text-muted)] text-xs mb-4">
              深吸一口气，静下心来，然后点击抽牌
            </p>
            <button
              onClick={handleDraw}
              className="px-10 py-3 rounded-xl font-cinzel tracking-widest text-sm transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                color: '#0a0714',
                fontWeight: 700,
                boxShadow: '0 4px 20px rgba(201,168,76,0.25)',
              }}
            >
              ✦ 抽取三张牌
            </button>
          </div>
        </div>
      )}

      {/* Drawing Step */}
      {(step === 'drawing' || step === 'reading') && (
        <div className="text-center">
          <p className="text-[var(--text-muted)] text-sm mb-8 tracking-wider">
            {step === 'drawing' ? '牌正在向你显现...' : '星辰正在解读你的命运...'}
          </p>
          <div className="flex justify-center items-end gap-4 md:gap-8 mb-8">
            {cards.map((card, i) => (
              <div key={card.id} className={`transition-all duration-500 ${revealIndex >= i ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                <TarotCardDisplay
                  card={card}
                  revealed={revealIndex >= i}
                  position={positions[i]}
                  size="lg"
                />
              </div>
            ))}
          </div>
          {step === 'reading' && (
            <div className="glass-card p-6 mt-4">
              <div className="flex items-center justify-center gap-3">
                <div className="w-4 h-4 rounded-full border-2 border-[var(--gold)] border-t-transparent animate-spin" />
                <span className="text-[var(--text-muted)] text-sm">占卜师正在感应牌面能量...</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Result Step */}
      {step === 'result' && (
        <div className="space-y-6">
          {/* Cards row */}
          <div className="flex justify-center items-end gap-4 md:gap-8">
            {cards.map((card, i) => (
              <TarotCardDisplay key={card.id} card={card} revealed position={positions[i]} size="lg" />
            ))}
          </div>

          {/* Card names & keywords */}
          <div className="grid grid-cols-3 gap-3">
            {cards.map((card, i) => (
              <div key={card.id} className="glass-card p-3 text-center">
                <div className="text-[var(--gold)] text-xs font-cinzel mb-1">{positions[i]}</div>
                <div className="text-[var(--text-primary)] text-sm font-semibold">{card.nameZh}</div>
                <div className="text-[var(--text-muted)] text-xs mt-1">{card.keywordsZh.slice(0, 2).join(' · ')}</div>
              </div>
            ))}
          </div>

          {/* Theme badge */}
          {theme && (
            <div className="flex justify-center">
              <span
                className="px-4 py-1.5 rounded-full text-xs font-cinzel tracking-widest border"
                style={{ borderColor: 'rgba(201,168,76,0.4)', color: 'var(--gold)', background: 'rgba(201,168,76,0.1)' }}
              >
                ✦ {theme}
              </span>
            </div>
          )}

          {/* Interpretation */}
          <div className="glass-card mystic-border p-6 md:p-8">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xl">✦</span>
              <h2 className="font-cinzel text-base text-[var(--gold)] tracking-wider">占卜师的解读</h2>
            </div>
            <div className="prose-mystic whitespace-pre-wrap text-[var(--text-primary)] leading-loose">
              {interpretation}
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={reset}
              className="px-8 py-3 rounded-xl font-cinzel tracking-widest text-sm border border-[rgba(201,168,76,0.3)] text-[var(--gold)] hover:bg-[rgba(201,168,76,0.1)] transition-all"
            >
              ↺ 重新占卜
            </button>
            <a
              href="/profile"
              className="px-8 py-3 rounded-xl font-cinzel tracking-widest text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.2)]"
            >
              查看我的记录 →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
