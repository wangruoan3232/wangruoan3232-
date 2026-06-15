'use client';
import { useState } from 'react';
import { createProfile } from '@/lib/storage';

interface Props {
  onDone: (name: string) => void;
}

export default function UserSetup({ onDone }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setError('请输入你的名字'); return; }
    createProfile(trimmed);
    onDone(trimmed);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="glass-card mystic-border max-w-md w-full p-8 text-center">
        <div className="text-5xl mb-4">✦</div>
        <h2 className="font-cinzel text-2xl gold-gradient mb-2">欢迎来到神秘塔罗</h2>
        <p className="text-[var(--text-muted)] text-sm mb-8 leading-relaxed">
          星辰知晓你的名字，<br />在开始之前，请让我认识你。
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="你的名字"
            maxLength={20}
            className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(201,168,76,0.3)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--gold)] text-center text-lg tracking-widest"
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl font-cinzel tracking-widest text-sm transition-all"
            style={{
              background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
              color: '#0a0714',
              fontWeight: 600,
            }}
          >
            开始我的旅程
          </button>
        </form>
      </div>
    </div>
  );
}
