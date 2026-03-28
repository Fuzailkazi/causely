'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, Download, Link, Check } from 'lucide-react';
import { SimulationResult } from '@/lib/types';
import { generateMarkdown } from '@/lib/export';
import { downloadPdf } from '@/lib/exportPdf';

interface ExportButtonsProps {
  result: SimulationResult;
}

type ButtonState = 'idle' | 'loading' | 'done';

export function ExportButtons({ result }: ExportButtonsProps) {
  const [copyState, setCopyState]  = useState<ButtonState>('idle');
  const [pdfState, setPdfState]    = useState<ButtonState>('idle');
  const [shareState, setShareState] = useState<ButtonState>('idle');

  async function handleCopy() {
    if (copyState !== 'idle') return;
    setCopyState('loading');
    try {
      const markdown = generateMarkdown(result);
      await navigator.clipboard.writeText(markdown);
      setCopyState('done');
      toast.success('Copied to clipboard ✓');
      setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      toast.error('Failed to copy — check clipboard permissions');
      setCopyState('idle');
    }
  }

  async function handlePdf() {
    if (pdfState !== 'idle') return;
    setPdfState('loading');
    const toastId = toast.loading('Generating PDF…');
    try {
      const elementId = `results-card-${result.id}`;
      const filename  = `causely-${result.feature.name.toLowerCase().replace(/\s+/g, '-').slice(0, 40)}`;
      await downloadPdf(elementId, filename);
      toast.success('PDF downloaded ✓', { id: toastId });
      setPdfState('done');
      setTimeout(() => setPdfState('idle'), 2000);
    } catch (err) {
      console.error(err);
      toast.error('PDF generation failed', { id: toastId });
      setPdfState('idle');
    }
  }

  async function handleShare() {
    if (shareState !== 'idle') return;
    setShareState('loading');
    try {
      const shareUrl = `https://causely.app/s/${result.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setShareState('done');
      toast.info('Link copied! (Sharing coming soon 🚀)');
      setTimeout(() => setShareState('idle'), 2000);
    } catch {
      toast.error('Failed to copy link');
      setShareState('idle');
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <ExportButton
        onClick={handleCopy}
        state={copyState}
        icon={<Copy className="w-3.5 h-3.5" />}
        doneIcon={<Check className="w-3.5 h-3.5 text-emerald-600" />}
        label="Copy Markdown"
        doneLabel="Copied!"
      />
      <ExportButton
        onClick={handlePdf}
        state={pdfState}
        icon={<Download className="w-3.5 h-3.5" />}
        doneIcon={<Check className="w-3.5 h-3.5 text-emerald-600" />}
        label="Download PDF"
        doneLabel="Downloaded!"
        loadingLabel="Generating…"
      />
      <ExportButton
        onClick={handleShare}
        state={shareState}
        icon={<Link className="w-3.5 h-3.5" />}
        doneIcon={<Check className="w-3.5 h-3.5 text-emerald-600" />}
        label="Share"
        doneLabel="Link copied!"
      />
    </div>
  );
}

/* ─── Internal button ─────────────────────────────────── */

interface ExportButtonProps {
  onClick: () => void;
  state: ButtonState;
  icon: React.ReactNode;
  doneIcon: React.ReactNode;
  label: string;
  doneLabel?: string;
  loadingLabel?: string;
}

function ExportButton({
  onClick,
  state,
  icon,
  doneIcon,
  label,
  doneLabel = 'Done!',
  loadingLabel = 'Working…',
}: ExportButtonProps) {
  const isLoading = state === 'loading';
  const isDone    = state === 'done';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
        border transition-all duration-150 select-none
        ${isDone
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : isLoading
          ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-wait'
          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 active:scale-95'
        }
      `}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 border-t-slate-500 animate-spin" />
      ) : isDone ? (
        doneIcon
      ) : (
        icon
      )}
      <span>
        {isLoading ? loadingLabel : isDone ? doneLabel : label}
      </span>
    </button>
  );
}
