import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Share2, X, Check } from 'lucide-react';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  filename: string;
  children: React.ReactNode;
}

export function ShareCardModal({ open, onClose, title, filename, children }: ShareCardModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const generatePng = async () => {
    if (!cardRef.current) return null;
    return toPng(cardRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#080808',
    });
  };

  const handleDownload = async () => {
    try {
      setBusy(true);
      const dataUrl = await generatePng();
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = dataUrl;
      link.click();
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    try {
      setBusy(true);
      const dataUrl = await generatePng();
      if (!dataUrl) return;
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `${filename}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'PURPLEM' });
      } else {
        await handleDownload();
      }
    } catch {
      // user cancelled share
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm">
      <div className="w-full max-w-[390px] animate-fade-up">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono-meta text-[10px] text-[var(--paper-muted)]">{title}</span>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border hairline text-[var(--paper-muted)] transition hover:border-[var(--paper)] hover:text-[var(--paper)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 9:16 Editorial Poster Frame */}
        <div
          ref={cardRef}
          className="relative flex aspect-[9/14] w-full flex-col justify-between overflow-hidden border hairline-strong bg-[#080808] p-7 text-[#f4f3ee]"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <span className="font-mono-meta text-[10px] tracking-[0.22em]">PURPLEM</span>
            <span className="font-mono-meta text-[9px] text-white/50">ZI WEI DOU SHU</span>
          </div>

          <div className="my-auto py-4">{children}</div>

          <div className="flex items-center justify-between border-t border-white/15 pt-3">
            <span className="font-mono-meta text-[9px] text-white/45">IMPERIAL STAR ARCHIVE</span>
            <span className="font-mono-meta text-[9px] text-white/60">PURPLEM.APP</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            onClick={handleDownload}
            disabled={busy}
            className="flex items-center justify-center gap-2 border hairline-strong bg-transparent py-3 font-mono-meta text-[11px] text-[var(--paper)] transition hover:bg-white/10 disabled:opacity-50"
          >
            {saved ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {saved ? 'SAVED' : 'SAVE PNG'}
          </button>
          <button
            onClick={handleNativeShare}
            disabled={busy}
            className="paper-card flex items-center justify-center gap-2 py-3 font-mono-meta text-[11px] font-medium transition hover:opacity-90 disabled:opacity-50"
          >
            <Share2 className="h-3.5 w-3.5" />
            SHARE STORY
          </button>
        </div>
      </div>
    </div>
  );
}
