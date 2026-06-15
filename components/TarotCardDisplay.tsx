'use client';
import { TarotCard } from '@/data/tarot';
import { useState } from 'react';

interface Props {
  card: TarotCard;
  revealed?: boolean;
  position?: string;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const suitColors: Record<string, string> = {
  wands: '#E74C3C',
  cups: '#3498DB',
  swords: '#85C1E9',
  pentacles: '#F4D03F',
};

export default function TarotCardDisplay({ card, revealed = true, position, onClick, size = 'md' }: Props) {
  const [flipped, setFlipped] = useState(revealed);

  const sizeClasses = {
    sm: 'w-20 h-32',
    md: 'w-28 h-44',
    lg: 'w-36 h-56',
  };

  const bgColor = card.suit ? suitColors[card.suit] : card.color;

  function handleClick() {
    if (!revealed) setFlipped(f => !f);
    onClick?.();
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {position && (
        <span className="text-xs text-[var(--text-muted)] tracking-widest uppercase">{position}</span>
      )}
      <div
        className={`${sizeClasses[size]} cursor-pointer relative`}
        style={{ perspective: '800px' }}
        onClick={handleClick}
      >
        <div
          className="w-full h-full transition-transform duration-700 relative"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(0deg)' : 'rotateY(180deg)',
          }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 rounded-xl border-2 flex flex-col items-center justify-between p-2 card-glow"
            style={{
              backfaceVisibility: 'hidden',
              background: `linear-gradient(160deg, ${bgColor}22 0%, #120d24 60%, ${bgColor}11 100%)`,
              borderColor: `${bgColor}66`,
            }}
          >
            <div className="text-center">
              <div className="text-[10px] text-[var(--text-muted)] tracking-widest uppercase font-cinzel">
                {card.arcana === 'major' ? card.number : card.suit}
              </div>
            </div>
            <div className="text-center flex-1 flex flex-col items-center justify-center gap-1">
              <div
                className="text-3xl leading-none"
                style={{ filter: `drop-shadow(0 0 8px ${bgColor}88)` }}
              >
                {card.symbol}
              </div>
              {size !== 'sm' && (
                <div className="text-xs font-cinzel text-[var(--gold-light)] text-center px-1 leading-tight">
                  {card.nameZh}
                </div>
              )}
            </div>
            {size === 'lg' && (
              <div className="text-center">
                <div className="text-[9px] text-[var(--text-muted)] leading-tight text-center px-1">
                  {card.keywordsZh.slice(0, 2).join(' · ')}
                </div>
              </div>
            )}
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 rounded-xl tarot-card-back flex items-center justify-center"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <div className="text-4xl opacity-40">✦</div>
          </div>
        </div>
      </div>
    </div>
  );
}
