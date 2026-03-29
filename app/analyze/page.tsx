'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import ChatInput from '@/components/chat/ChatInput';
import UserMessage from '@/components/chat/UserMessage';
import AssistantMessage from '@/components/chat/AssistantMessage';
import TypingIndicator from '@/components/chat/TypingIndicator';
import QuickReplies from '@/components/chat/QuickReplies';
import { ResultsCard } from '@/components/results/ResultsCard';
import { MiniFeatureInput } from '@/components/comparison/MiniFeatureInput';
import { ComparisonView } from '@/components/comparison/ComparisonView';
import {
  FeatureInput,
  SimulationResult,
  WhatIfScenario,
  ComparisonVerdict,
} from '@/lib/types';
import { saveSimulation } from '@/lib/storage';
import { getUserContext } from '@/lib/user-context';
import { msgVariants } from '@/lib/motionVariants';

type Step =
  | 'asking_name'
  | 'asking_description'
  | 'asking_target'
  | 'asking_metrics'
  | 'simulating'
  | 'results'
  | 'followup';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: React.ReactNode;
}

function uid() {
  return Math.random().toString(36).slice(2);
}

const ANALYSIS_LINES = [
  'Checking activation patterns…',
  'Modeling retention curves…',
  'Calculating revenue impact…',
  'Estimating NPS shift…',
  'Weighing risks and assumptions…',
  'Finalising predictions…',
];

function AnalysisStatus({ featureName }: { featureName: string }) {
  const [lineIdx, setLineIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLineIdx(i => (i + 1) % ANALYSIS_LINES.length), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-medium text-slate-700">Analyzing <span className="text-indigo-600">{featureName}</span>…</p>
      <AnimatePresence mode="wait">
        <motion.p
          key={lineIdx}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="text-sm text-slate-400"
        >
          {ANALYSIS_LINES[lineIdx]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

interface MetricsFormProps {
  onSubmit: (metrics: FeatureInput['currentMetrics']) => void;
}

function MetricsForm({ onSubmit }: MetricsFormProps) {
  const [activation, setActivation] = useState('');
  const [retention, setRetention]   = useState('');
  const [revenue, setRevenue]       = useState('');
  const [nps, setNps]               = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      ...(activation !== '' && { activation: Number(activation) }),
      ...(retention  !== '' && { retention:  Number(retention)  }),
      ...(revenue    !== '' && { revenue:    Number(revenue)    }),
      ...(nps        !== '' && { nps:        Number(nps)        }),
    });
  }

  const inputCls = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-300 focus:bg-white transition-colors';
  const labelCls = 'text-xs font-medium text-slate-500';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-slate-700">Enter your current metrics (leave blank to use estimates):</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className={labelCls}>Activation Rate (%)</label>
          <input type="number" min={0} max={100} placeholder="e.g. 42" value={activation} onChange={e => setActivation(e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelCls}>Retention Rate (%)</label>
          <input type="number" min={0} max={100} placeholder="e.g. 35" value={retention} onChange={e => setRetention(e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelCls}>Revenue per User ($)</label>
          <input type="number" min={0} placeholder="e.g. 12" value={revenue} onChange={e => setRevenue(e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelCls}>NPS Score</label>
          <input type="number" min={-100} max={100} placeholder="e.g. 28" value={nps} onChange={e => setNps(e.target.value)} className={inputCls} />
        </div>
      </div>
      <button
        type="submit"
        className="self-start px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
      >
        Run Simulation →
      </button>
    </form>
  );
}

function AnalyzeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialName = searchParams.get('name') ?? '';

  const [step, setStep] = useState<Step>(initialName ? 'asking_description' : 'asking_name');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [compareMode, setCompareMode] = useState<'idle' | 'input' | 'loading' | 'done'>('idle');
  const [compareFeatureA, setCompareFeatureA] = useState<SimulationResult | null>(null);
  const [compareFeatureB, setCompareFeatureB] = useState<SimulationResult | null>(null);
  const [compareVerdict, setCompareVerdict] = useState<ComparisonVerdict | null>(null);

  const featureRef = useRef<Partial<FeatureInput>>({});
  const lastResultRef = useRef<SimulationResult | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Seed the feature name from URL and show first question
  useEffect(() => {
    if (initialName) {
      featureRef.current = { name: initialName };
      addMessage({ role: 'user', content: initialName });
      setTimeout(() => {
        addMessage({
          role: 'assistant',
          content: (
            <p>Nice! Tell me more about <strong>{initialName}</strong>. What problem does it solve and how does it work?</p>
          ),
        });
      }, 200);
    } else {
      addMessage({
        role: 'assistant',
        content: <p>What feature are you analyzing? Give it a name.</p>,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  function addMessage(msg: Omit<ChatMessage, 'id'>) {
    setMessages(prev => [...prev, { ...msg, id: uid() }]);
  }

  function handleNameSubmit(text: string) {
    featureRef.current = { name: text };
    addMessage({ role: 'user', content: text });
    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: <p>Got it! Tell me more about <strong>{text}</strong>. What problem does it solve and how does it work?</p>,
      });
      setStep('asking_description');
    }, 300);
  }

  function handleDescriptionSubmit(text: string) {
    featureRef.current.description = text;
    addMessage({ role: 'user', content: text });
    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: (
          <div className="flex flex-col gap-3">
            <p>Who is this feature for? Describe your target users.</p>
            <QuickReplies
              options={['New users (first 7 days)', 'Power users', 'All users', 'Enterprise customers']}
              onSelect={handleTargetSubmit}
            />
          </div>
        ),
      });
      setStep('asking_target');
    }, 300);
  }

  function handleTargetSubmit(text: string) {
    featureRef.current.targetUser = text;
    addMessage({ role: 'user', content: text });
    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: (
          <div className="flex flex-col gap-3">
            <p>Last question — do you know your current metrics, or should I use industry estimates?</p>
            <QuickReplies
              options={['Use industry estimates', 'I have my own metrics']}
              onSelect={handleMetricsChoice}
            />
          </div>
        ),
      });
      setStep('asking_metrics');
    }, 300);
  }

  function handleMetricsChoice(choice: string) {
    addMessage({ role: 'user', content: choice });
    if (choice === 'Use industry estimates') {
      setTimeout(() => runSimulation(), 300);
    } else {
      setTimeout(() => {
        addMessage({ role: 'assistant', content: <MetricsForm onSubmit={handleMetricsSubmit} /> });
      }, 300);
    }
  }

  function handleMetricsSubmit(metrics: FeatureInput['currentMetrics']) {
    featureRef.current.currentMetrics = metrics;
    runSimulation();
  }

  const runSimulation = useCallback(async (followUpText?: string, scenario?: WhatIfScenario) => {
    const feature = featureRef.current as FeatureInput;
    const userContext = getUserContext() ?? undefined;
    setStep('simulating');
    setIsLoading(true);

    if (!followUpText) {
      addMessage({ role: 'assistant', content: <AnalysisStatus featureName={feature.name} /> });
    }

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature,
          ...(scenario && { scenario }),
          ...(followUpText && { followUpContext: followUpText }),
          ...(userContext && { userContext }),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      const result = data as SimulationResult;
      saveSimulation(result);
      lastResultRef.current = result;

      setMessages(prev => {
        const withoutAnalyzing = followUpText ? prev : prev.slice(0, -1);
        return [
          ...withoutAnalyzing,
          {
            id: uid(),
            role: 'assistant' as const,
            content: (
              <ResultsCard
                result={result}
                onFollowUp={text => handleFollowUp(text, result)}
                onCompare={() => { setCompareFeatureA(result); setCompareMode('input'); }}
              />
            ),
          },
        ];
      });
      setStep('results');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setMessages(prev => {
        const withoutAnalyzing = prev.slice(0, -1);
        return [
          ...withoutAnalyzing,
          {
            id: uid(),
            role: 'assistant' as const,
            content: (
              <div className="flex flex-col gap-3">
                <p className="text-rose-600">Oops! Something went wrong. <span className="text-slate-500 text-xs">({msg})</span></p>
                <button
                  type="button"
                  onClick={() => runSimulation(followUpText, scenario)}
                  className="self-start text-sm text-indigo-600 hover:underline"
                >
                  Try again →
                </button>
              </div>
            ),
          },
        ];
      });
      setStep('results');
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFollowUp(text: string, _previousResult: SimulationResult) {
    addMessage({ role: 'user', content: text });

    if (/compare/i.test(text)) {
      setCompareFeatureA(_previousResult ?? lastResultRef.current);
      setCompareMode('input');
      return;
    }

    const adoptionMatch = text.match(/(\d+)\s*%/);
    if (adoptionMatch && /adoption/i.test(text)) {
      const adoptionRate = parseInt(adoptionMatch[1], 10);
      setStep('followup');
      runSimulation(text, { adoptionRate, implementationQuality: 75, marketCondition: 'neutral' });
      return;
    }

    setStep('followup');
    runSimulation(text);
  }

  async function handleCompareSubmit(name: string, description: string) {
    setCompareMode('loading');
    try {
      const simRes = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feature: {
            name,
            description,
            targetUser: compareFeatureA?.feature.targetUser ?? 'All users',
          },
        }),
      });
      if (!simRes.ok) throw new Error('Simulation failed');
      const resultB = (await simRes.json()) as SimulationResult;
      setCompareFeatureB(resultB);

      const cmpRes = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureA: compareFeatureA, featureB: resultB }),
      });
      const { verdict } = await cmpRes.json();
      setCompareVerdict(verdict);
      setCompareMode('done');
    } catch {
      setCompareMode('idle');
    }
  }

  function handleCloseComparison() {
    setCompareMode('idle');
    setCompareFeatureA(null);
    setCompareFeatureB(null);
    setCompareVerdict(null);
  }

  function handleChatSubmit(text: string) {
    if (!text.trim() || isLoading) return;
    switch (step) {
      case 'asking_name':        handleNameSubmit(text);        break;
      case 'asking_description': handleDescriptionSubmit(text); break;
      case 'asking_target':      handleTargetSubmit(text);      break;
      case 'asking_metrics':     handleMetricsChoice(text);     break;
      case 'results':
      case 'followup':           handleFollowUp(text, {} as SimulationResult); break;
      default: break;
    }
  }

  const inputPlaceholder: Record<Step, string> = {
    asking_name:         'Feature name…',
    asking_description:  'Describe the problem it solves…',
    asking_target:       'Who is this feature for?',
    asking_metrics:      'Use estimates or describe your metrics…',
    simulating:          'Analyzing…',
    results:             'Ask a follow-up question…',
    followup:            'Ask another question…',
  };

  const showInput = step !== 'simulating';

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] overflow-hidden bg-white">
      <main className="flex-1 overflow-y-auto hide-scrollbar">
        <div className="max-w-3xl mx-auto px-4 pt-6 pb-32">
          {/* Back + new */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="text-xs text-slate-400 hover:text-indigo-600 transition-colors"
            >
              ← Dashboard
            </button>
            <button
              type="button"
              onClick={() => router.push('/analyze')}
              className="text-xs text-slate-400 hover:text-indigo-600 transition-colors"
            >
              + New simulation
            </button>
          </div>

          {/* Messages */}
          <div className="flex flex-col gap-4">
            <AnimatePresence initial={false}>
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  variants={msgVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {msg.role === 'user'
                    ? <UserMessage content={msg.content as string} />
                    : <AssistantMessage content={msg.content} />
                  }
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div variants={msgVariants} initial="hidden" animate="visible">
                <TypingIndicator />
              </motion.div>
            )}
          </div>

          {/* Comparison panels */}
          <AnimatePresence>
            {compareMode === 'input' && (
              <motion.div
                key="compare-input"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="mt-4"
              >
                <MiniFeatureInput
                  onSubmit={handleCompareSubmit}
                  onCancel={handleCloseComparison}
                  isLoading={false}
                />
              </motion.div>
            )}
            {compareMode === 'loading' && (
              <motion.div
                key="compare-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-4"
              >
                <AssistantMessage content={<TypingIndicator />} />
              </motion.div>
            )}
            {compareMode === 'done' && compareFeatureA && compareFeatureB && compareVerdict && (
              <motion.div
                key="compare-result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4"
              >
                <ComparisonView
                  featureA={compareFeatureA}
                  featureB={compareFeatureB}
                  verdict={compareVerdict}
                  onExport={() => {}}
                  onAddAnother={() => setCompareMode('input')}
                  onClose={handleCloseComparison}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>
      </main>

      {showInput && (
        <div className="fixed bottom-0 left-0 right-0 z-20">
          <ChatInput
            onSubmit={handleChatSubmit}
            placeholder={inputPlaceholder[step]}
            isLoading={isLoading}
            disabled={isLoading}
            autoFocus
          />
        </div>
      )}
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[calc(100vh-56px)]">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <AnalyzeContent />
    </Suspense>
  );
}
