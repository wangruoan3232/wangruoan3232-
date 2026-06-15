'use client';
import { useState } from 'react';
import { tarotCards, TarotCard, getMajorArcana, getMinorArcana, suitNames } from '@/data/tarot';
import TarotCardDisplay from '@/components/TarotCardDisplay';

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'major', label: '大阿尔卡那' },
  { key: 'wands', label: '权杖' },
  { key: 'cups', label: '圣杯' },
  { key: 'swords', label: '宝剑' },
  { key: 'pentacles', label: '星币' },
];

export default function CardsPage() {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TarotCard | null>(null);
  const [question, setQuestion] = useState('');
  const [meaning, setMeaning] = useState('');
  const [loadingMeaning, setLoadingMeaning] = useState(false);

  const filtered = tarotCards.filter(c => {
    const matchFilter =
      filter === 'all' ||
      (filter === 'major' && c.arcana === 'major') ||
      c.suit === filter;
    const matchSearch =
      !search ||
      c.nameZh.includes(search) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.keywordsZh.some(k => k.includes(search));
    return matchFilter && matchSearch;
  });

  async function fetchMeaning(card: TarotCard, q: string) {
    setLoadingMeaning(true);
    setMeaning('');
    try {
      const res = await fetch('/api/card-meaning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ card, question: q }),
      });
      const data = await res.json();
      setMeaning(data.meaning || data.error || '');
    } catch {
      setMeaning('解读失败，请稍后重试');
    } finally {
      setLoadingMeaning(false);
    }
  }

  function openCard(card: TarotCard) {
    setSelected(card);
    setMeaning('');
    setQuestion('');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">☽</div>
        <h1 className="font-cinzel text-3xl gold-gradient mb-2">塔罗牌义查询</h1>
        <p className="text-[var(--text-muted)] text-sm">探索全部 78 张塔罗牌的深层象征</p>
      </div>

      {/* Filter & Search */}
      <div className="glass-card p-4 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-cinzel tracking-wider transition-all border ${
                filter === f.key
                  ? 'border-[var(--gold)] bg-[rgba(201,168,76,0.15)] text-[var(--gold)]'
                  : 'border-[rgba(201,168,76,0.15)] text-[var(--text-muted)] hover:border-[rgba(201,168,76,0.3)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索牌名或关键词..."
          className="px-3 py-2 rounded-lg bg-[rgba(255,255,255,0.04)] border border-[rgba(201,168,76,0.2)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none focus:border-[var(--gold)] w-full md:w-48"
        />
      </div>

      <p className="text-[var(--text-muted)] text-xs mb-4">共 {filtered.length} 张牌</p>

      {/* Card Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {filtered.map(card => (
          <button
            key={card.id}
            onClick={() => openCard(card)}
            className="flex flex-col items-center gap-1 group"
          >
            <TarotCardDisplay card={card} revealed size="sm" />
            <span className="text-[9px] text-[var(--text-muted)] group-hover:text-[var(--gold)] transition-colors text-center leading-tight">
              {card.nameZh}
            </span>
          </button>
        ))}
      </div>

      {/* Card Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={e => { if (e.target === e.currentTarget) { setSelected(null); setMeaning(''); } }}
        >
          <div className="glass-card mystic-border max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <TarotCardDisplay card={selected} revealed size="md" />
                <div>
                  <div className="text-[var(--text-muted)] text-xs font-cinzel tracking-widest mb-1">
                    {selected.arcana === 'major' ? `大阿尔卡那 ${selected.number}` : `${suitNames[selected.suit!]} ${selected.number}`}
                  </div>
                  <h2 className="font-cinzel text-xl text-[var(--gold)] mb-1">{selected.nameZh}</h2>
                  <p className="text-[var(--text-muted)] text-sm">{selected.name}</p>
                  {selected.element && (
                    <span className="text-xs px-2 py-0.5 rounded border border-[rgba(201,168,76,0.3)] text-[var(--gold)] mt-1 inline-block">
                      元素：{selected.element}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => { setSelected(null); setMeaning(''); }} className="text-[var(--text-muted)] hover:text-white text-xl p-1">✕</button>
            </div>

            {/* Keywords */}
            <div className="flex flex-wrap gap-2 mb-4">
              {selected.keywordsZh.map(k => (
                <span key={k} className="text-xs px-2 py-1 rounded-full bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.2)] text-[var(--gold)]">
                  {k}
                </span>
              ))}
            </div>

            {/* Description */}
            <p className="text-[var(--text-muted)] text-sm leading-relaxed mb-4 italic">{selected.description}</p>

            {/* Upright & Reversed */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-[rgba(39,174,96,0.08)] border border-[rgba(39,174,96,0.2)]">
                <div className="text-xs font-cinzel text-green-400 mb-2 tracking-wider">↑ 正位含义</div>
                <p className="text-[var(--text-primary)] text-sm leading-relaxed">{selected.uprightMeaning}</p>
              </div>
              <div className="p-4 rounded-xl bg-[rgba(231,76,60,0.08)] border border-[rgba(231,76,60,0.2)]">
                <div className="text-xs font-cinzel text-red-400 mb-2 tracking-wider">↓ 逆位含义</div>
                <p className="text-[var(--text-primary)] text-sm leading-relaxed">{selected.reversedMeaning}</p>
              </div>
            </div>

            {/* AI Deep Reading */}
            <div className="border-t border-[rgba(201,168,76,0.15)] pt-5">
              <h3 className="font-cinzel text-sm text-[var(--gold)] mb-3 tracking-wider">✦ 深度 AI 解读</h3>
              <textarea
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="可选：输入你想针对这张牌问的问题..."
                rows={2}
                className="w-full px-3 py-2 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[rgba(201,168,76,0.2)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none focus:border-[var(--gold)] resize-none mb-3"
              />
              <button
                onClick={() => fetchMeaning(selected, question)}
                disabled={loadingMeaning}
                className="px-6 py-2 rounded-xl text-sm font-cinzel tracking-wider transition-all disabled:opacity-50"
                style={{
                  background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                  color: '#0a0714',
                  fontWeight: 600,
                }}
              >
                {loadingMeaning ? '解读中...' : '获取深度解读'}
              </button>

              {meaning && (
                <div className="mt-4 p-4 rounded-xl bg-[rgba(107,33,168,0.1)] border border-[rgba(107,33,168,0.2)]">
                  <p className="text-[var(--text-primary)] text-sm leading-loose whitespace-pre-wrap">{meaning}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
