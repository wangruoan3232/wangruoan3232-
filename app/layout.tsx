import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'ARCANA · 神秘塔罗',
  description: '用塔罗牌探索内心，洞见命运的轨迹',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen gradient-mystic">
        <Navigation />
        <main className="pt-16 min-h-screen relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
