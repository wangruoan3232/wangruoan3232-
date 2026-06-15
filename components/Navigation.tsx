'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [
  { href: '/', label: '首页', icon: '✦' },
  { href: '/reading', label: '三牌占卜', icon: '⟐' },
  { href: '/cards', label: '牌义查询', icon: '☽' },
  { href: '/upload', label: '图片解读', icon: '◈' },
  { href: '/profile', label: '我的记录', icon: '◉' },
];

export default function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card rounded-none border-b border-t-0 border-x-0">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">✦</span>
          <span className="font-cinzel text-lg tracking-widest gold-gradient font-semibold">
            ARCANA
          </span>
          <span className="text-xs text-[var(--text-muted)] tracking-widest hidden sm:block">
            神秘塔罗
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-2 rounded-lg text-sm tracking-wide transition-all flex items-center gap-1.5 ${
                pathname === l.href
                  ? 'bg-[rgba(201,168,76,0.15)] text-[var(--gold)] border border-[rgba(201,168,76,0.3)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.05)]'
              }`}
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-[var(--gold)] p-2"
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-[rgba(201,168,76,0.15)] px-4 py-3 flex flex-col gap-2">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`px-4 py-3 rounded-lg text-sm flex items-center gap-2 transition-all ${
                pathname === l.href
                  ? 'bg-[rgba(201,168,76,0.15)] text-[var(--gold)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
