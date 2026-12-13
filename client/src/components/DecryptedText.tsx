import { useEffect, useState } from 'react';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//[]#:*';

interface DecryptedTextProps {
  text: string;
  active?: boolean;
  durationMs?: number;
  className?: string;
}

export function DecryptedText({
  text,
  active = true,
  durationMs = 950,
  className = '',
}: DecryptedTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!active) return;

    const start = performance.now();
    let rafId = 0;

    const update = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const lockedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i]!;
        if (ch === ' ') {
          next += ' ';
        } else if (i < lockedCount) {
          next += ch;
        } else {
          const randIndex = Math.floor(Math.random() * SCRAMBLE_CHARS.length);
          next += SCRAMBLE_CHARS[randIndex] ?? ch;
        }
      }

      setDisplay(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(update);
      } else {
        setDisplay(text);
      }
    };

    rafId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, durationMs, text]);

  return <span className={className}>{display}</span>;
}
