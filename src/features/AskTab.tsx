import { useRef, useState } from 'react';
import { ArrowUp, RotateCcw } from 'lucide-react';
import type { ZiWeiChart } from '@shared/ziwei/engine.js';
import { streamAskOracle } from '@/lib/api';

interface AskTabProps {
  chart: ZiWeiChart;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const STARTER_PROMPTS = [
  'Why do I keep repeating the same pattern in love?',
  'What is my chart telling me about my career this year?',
  'What am I avoiding right now that I already know is true?',
  'Where is my hidden leverage financially?',
];

export function AskTab({ chart }: AskTabProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const sendQuestion = async (raw: string) => {
    const q = raw.trim();
    if (!q || streaming) return;

    const history = [...messages];
    setMessages((prev) => [...prev, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    try {
      await streamAskOracle(q, history, chart, (chunk) => {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === 'assistant') {
            next[next.length - 1] = { ...last, content: last.content + chunk };
          }
          return next;
        });
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
    } catch {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: 'assistant',
          content: 'Connection interrupted. Ask again when you are ready.',
        };
        return next;
      });
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col px-5 pb-28 pt-safe animate-fade-up">
      <header className="flex items-center justify-between border-b hairline py-4">
        <div>
          <p className="font-mono-meta text-[10px] text-[var(--paper-muted)]">
            ORACLE · GROUNDED IN YOUR CHART
          </p>
          <h1 className="font-editorial mt-0.5 text-[32px] leading-none">Ask the Void</h1>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="flex h-8 w-8 items-center justify-center border hairline text-[var(--paper-muted)] hover:border-[var(--paper)] hover:text-[var(--paper)]"
            aria-label="Clear conversation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </header>

      <div className="flex-1 py-6">
        {messages.length === 0 ? (
          <div>
            <p className="font-editorial text-[30px] leading-snug text-[var(--paper)]">
              Ask one honest question. No hedging, no platitudes.
            </p>
            <p className="mt-2 text-[13px] text-[var(--paper-muted)]">
              Every answer reads your actual {chart.bigThree.coreStarEn} chart, Love Palace, and
              current 10-year arc.
            </p>

            <div className="mt-7 divide-y divide-[var(--ink-border)] border-y hairline">
              {STARTER_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => sendQuestion(prompt)}
                  className="flex w-full items-center justify-between py-4 text-left text-[14px] text-[var(--paper)]/90 transition hover:pl-1.5"
                >
                  <span>{prompt}</span>
                  <span className="font-mono-meta ml-3 text-[10px] text-[var(--paper-faint)]">
                    0{idx + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-7">
            {messages.map((msg, idx) => (
              <div key={idx} className="animate-fade-up">
                {msg.role === 'user' ? (
                  <div className="border-b hairline pb-3 text-right">
                    <p className="font-mono-meta text-[9px] text-[var(--paper-faint)]">YOU ASKED</p>
                    <p className="font-editorial mt-1 text-[23px] leading-snug text-[var(--paper)]">
                      {msg.content}
                    </p>
                  </div>
                ) : (
                  <div className="border-l border-white/30 pl-4">
                    <p className="font-mono-meta text-[9px] text-[var(--paper-muted)]">PURPLEM</p>
                    <div className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-[var(--paper)]/90">
                      {msg.content || (streaming ? 'Reading palaces...' : '')}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Fixed Editorial Input Bar above Tab Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="sticky bottom-[74px] flex items-center gap-2 border hairline-strong bg-[#0a0a0a] px-3.5 py-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about love, timing, work, or a decision..."
          disabled={streaming}
          className="flex-1 bg-transparent text-[14px] text-[var(--paper)] placeholder:text-[var(--paper-faint)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || streaming}
          className="paper-card flex h-8 w-8 items-center justify-center transition disabled:opacity-30"
          aria-label="Send"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
