'use client';
import { useState, useRef } from 'react';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(f: File) {
    if (!f.type.startsWith('image/')) { setError('请上传图片文件'); return; }
    if (f.size > 10 * 1024 * 1024) { setError('图片大小不能超过 10MB'); return; }
    setFile(f);
    setError('');
    setAnalysis('');
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  async function handleAnalyze() {
    if (!file) { setError('请先上传塔罗牌图片'); return; }
    setLoading(true);
    setError('');
    setAnalysis('');
    try {
      const form = new FormData();
      form.append('image', file);
      form.append('question', question);
      const res = await fetch('/api/upload-analyze', { method: 'POST', body: form });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析失败，请重试');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setQuestion('');
    setAnalysis('');
    setError('');
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">◈</div>
        <h1 className="font-cinzel text-3xl gold-gradient mb-2">图片解读</h1>
        <p className="text-[var(--text-muted)] text-sm">上传你手中的塔罗牌，获得专业解读</p>
      </div>

      <div className="glass-card mystic-border p-6 md:p-8 space-y-6">
        {/* Upload area */}
        {!preview ? (
          <div
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              dragOver ? 'border-[var(--gold)] bg-[rgba(201,168,76,0.08)]' : 'border-[rgba(201,168,76,0.25)] hover:border-[rgba(201,168,76,0.5)]'
            }`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <div className="text-5xl mb-4 text-[var(--text-muted)]">◈</div>
            <p className="text-[var(--text-primary)] mb-2">拖拽或点击上传塔罗牌图片</p>
            <p className="text-[var(--text-muted)] text-xs">支持 JPG、PNG、WEBP，最大 10MB</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
          </div>
        ) : (
          <div className="relative">
            <img
              src={preview}
              alt="上传的塔罗牌"
              className="max-h-80 mx-auto rounded-xl border border-[rgba(201,168,76,0.3)] object-contain"
            />
            {!analysis && (
              <button
                onClick={reset}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center text-sm hover:bg-black/80 transition-all"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* Question input */}
        {preview && !analysis && (
          <div className="space-y-4">
            <textarea
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="可选：你想针对这张牌提出什么问题？（不填则获取通用解读）"
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.04)] border border-[rgba(201,168,76,0.2)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none focus:border-[var(--gold)] resize-none"
            />
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <div className="flex gap-3">
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="flex-1 py-3 rounded-xl font-cinzel tracking-widest text-sm transition-all disabled:opacity-50 hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #c9a84c, #e8c97a)',
                  color: '#0a0714',
                  fontWeight: 700,
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-[#0a0714] border-t-transparent rounded-full animate-spin" />
                    分析中...
                  </span>
                ) : '✦ 开始解读'}
              </button>
              <button
                onClick={reset}
                className="px-4 py-3 rounded-xl border border-[rgba(201,168,76,0.25)] text-[var(--text-muted)] hover:text-[var(--text-primary)] text-sm transition-all"
              >
                重新上传
              </button>
            </div>
          </div>
        )}

        {/* Analysis result */}
        {analysis && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">✦</span>
              <h2 className="font-cinzel text-base text-[var(--gold)] tracking-wider">解读结果</h2>
            </div>
            <div className="p-5 rounded-xl bg-[rgba(107,33,168,0.08)] border border-[rgba(107,33,168,0.2)]">
              <p className="text-[var(--text-primary)] text-sm leading-loose whitespace-pre-wrap">{analysis}</p>
            </div>
            <button
              onClick={reset}
              className="w-full py-3 rounded-xl font-cinzel tracking-widest text-sm border border-[rgba(201,168,76,0.3)] text-[var(--gold)] hover:bg-[rgba(201,168,76,0.1)] transition-all"
            >
              ↺ 解读另一张牌
            </button>
          </div>
        )}

        {/* Tips */}
        {!preview && (
          <div className="border-t border-[rgba(201,168,76,0.1)] pt-5">
            <p className="text-[var(--text-muted)] text-xs text-center mb-3 font-cinzel tracking-wider">使用提示</p>
            <ul className="text-[var(--text-muted)] text-xs space-y-2 list-none">
              {[
                '支持所有主流塔罗牌系统：韦特塔罗、马赛塔罗、托特塔罗等',
                '图片越清晰，识别与解读越准确',
                '可以上传正位或逆位的牌，AI 都能识别',
                '建议在光线充足的环境下拍摄',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[var(--gold)] mt-0.5">✦</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
